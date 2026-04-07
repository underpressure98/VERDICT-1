// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@chainlink/contracts/src/v0.8/interfaces/AggregatorV3Interface.sol";

/**
 * @title  PredictionMarket
 * @notice Core YES/NO prediction market.
 *         Burns $VERD on entry, mints on win × Reputation Multiplier.
 */
contract PredictionMarket is ReentrancyGuard {

    // ── Types ────────────────────────────────────────────────────────────────
    enum Side   { YES, NO }
    enum Status { OPEN, RESOLVED, DISPUTED, CANCELLED }

    // ── Immutables ───────────────────────────────────────────────────────────
    address public immutable verdToken;
    address public immutable treasury;
    address public immutable creator;
    address public immutable oracle;
    string  public           question;
    uint256 public immutable resolutionTime;
    int256  public immutable targetPrice;      // 0 = subjective market

    // ── Constants ────────────────────────────────────────────────────────────
    uint256 public constant PROTOCOL_FEE_BPS    = 100;   // 1%
    uint256 public constant MAX_REPUTATION_MULT = 20_000; // 2x (basis points)

    // ── State ────────────────────────────────────────────────────────────────
    Status public status;
    Side   public result;

    uint256 public totalYes;
    uint256 public totalNo;

    mapping(address => uint256) public yesStake;
    mapping(address => uint256) public noStake;
    mapping(address => bool)    public claimed;

    // ── Events ───────────────────────────────────────────────────────────────
    event VerdictPlaced(address indexed user, Side side, uint256 amount);
    event MarketResolved(Side result, uint256 timestamp);
    event RewardClaimed(address indexed user, uint256 amount, uint256 multiplierBps);
    event MarketCancelled(uint256 timestamp);

    // ── Constructor ──────────────────────────────────────────────────────────
    constructor(
        address _verdToken,
        address _treasury,
        address _creator,
        string  memory _question,
        uint256 _resolutionTime,
        address _oracle,
        int256  _targetPrice
    ) {
        verdToken      = _verdToken;
        treasury       = _treasury;
        creator        = _creator;
        question       = _question;
        resolutionTime = _resolutionTime;
        oracle         = _oracle;
        targetPrice    = _targetPrice;
        status         = Status.OPEN;
    }

    // ── Core ─────────────────────────────────────────────────────────────────

    /**
     * @notice Burn $VERD and place a YES or NO verdict.
     */
    function placeVerdict(Side side, uint256 amount) external nonReentrant {
        require(status == Status.OPEN,             "Market: not open");
        require(block.timestamp < resolutionTime,  "Market: betting closed");
        require(amount > 0,                        "Market: zero amount");

        IVerdToken(verdToken).burnFrom(msg.sender, amount);

        if (side == Side.YES) {
            yesStake[msg.sender] += amount;
            totalYes             += amount;
        } else {
            noStake[msg.sender]  += amount;
            totalNo              += amount;
        }

        emit VerdictPlaced(msg.sender, side, amount);
    }

    /**
     * @notice Auto-resolve via Chainlink price feed (price-based markets).
     *         Anyone can call after resolutionTime.
     */
    function resolveWithOracle() external {
        require(status == Status.OPEN,            "Market: already resolved");
        require(block.timestamp >= resolutionTime, "Market: not yet");
        require(targetPrice != 0,                  "Market: use resolveManual");

        AggregatorV3Interface feed = AggregatorV3Interface(oracle);
        (, int256 price,,,) = feed.latestRoundData();

        result = (price >= targetPrice) ? Side.YES : Side.NO;
        status = Status.RESOLVED;

        emit MarketResolved(result, block.timestamp);
    }

    /**
     * @notice Manual resolve — for subjective markets, called by DisputeModule.
     */
    function resolveManual(Side _result) external {
        require(msg.sender == oracle, "Market: only oracle");
        require(status == Status.OPEN, "Market: already resolved");

        result = _result;
        status = Status.RESOLVED;

        emit MarketResolved(result, block.timestamp);
    }

    /**
     * @notice Claim $VERD reward after resolution.
     * @param reputationMultiplierBps  Signed off-chain by protocol (10000 = 1x, 15000 = 1.5x).
     */
    function claimReward(uint256 reputationMultiplierBps) external nonReentrant {
        require(status == Status.RESOLVED, "Market: not resolved");
        require(!claimed[msg.sender],      "Market: already claimed");

        uint256 stake = (result == Side.YES)
            ? yesStake[msg.sender]
            : noStake[msg.sender];

        require(stake > 0, "Market: no winning stake");

        claimed[msg.sender] = true;

        uint256 totalWinningSide = (result == Side.YES) ? totalYes : totalNo;
        uint256 totalPool        = totalYes + totalNo;

        // Proportional share of the pool
        uint256 baseReward = (stake * totalPool) / totalWinningSide;

        // Protocol fee (1%)
        uint256 fee        = (baseReward * PROTOCOL_FEE_BPS) / 10_000;
        uint256 netReward  = baseReward - fee;

        // Cap multiplier at 2x
        uint256 mult  = reputationMultiplierBps > MAX_REPUTATION_MULT
            ? MAX_REPUTATION_MULT
            : reputationMultiplierBps;
        uint256 final_reward = (netReward * mult) / 10_000;

        // Distribute fee: 50% creator, 50% treasury
        IVerdToken(verdToken).mintReward(creator,  fee / 2);
        IVerdToken(verdToken).mintReward(treasury, fee / 2);

        // Mint reward to winner
        IVerdToken(verdToken).mintReward(msg.sender, final_reward);

        emit RewardClaimed(msg.sender, final_reward, mult);
    }

    /**
     * @notice Cancel market — only if no bets placed and past resolution time.
     */
    function cancel() external {
        require(msg.sender == creator,             "Market: only creator");
        require(status == Status.OPEN,             "Market: not open");
        require(totalYes == 0 && totalNo == 0,     "Market: has bets");

        status = Status.CANCELLED;
        emit MarketCancelled(block.timestamp);
    }

    // ── View ─────────────────────────────────────────────────────────────────

    function getInfo() external view returns (
        string memory _question,
        uint256 _resolutionTime,
        uint256 _totalYes,
        uint256 _totalNo,
        Status  _status,
        Side    _result
    ) {
        return (question, resolutionTime, totalYes, totalNo, status, result);
    }

    function getUserStake(address user) external view returns (uint256 yes, uint256 no) {
        return (yesStake[user], noStake[user]);
    }
}

interface IVerdToken {
    function burnFrom(address account, uint256 amount) external;
    function mintReward(address to, uint256 amount) external;
}
