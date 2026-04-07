// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./PredictionMarket.sol";

/**
 * @title  MarketFactory
 * @notice Deploys a new isolated PredictionMarket per financial event.
 *         Anyone can create a market by burning a $VERD creation fee.
 */
contract MarketFactory is Ownable {

    address public immutable verdToken;
    address public treasury;
    uint256 public creationFee = 100 * 1e18; // 100 $VERD

    address[] public allMarkets;
    mapping(address => bool)    public isMarket;
    mapping(address => address[]) public creatorMarkets;

    event MarketCreated(
        address indexed market,
        address indexed creator,
        string  question,
        uint256 resolutionTime,
        address oracle
    );
    event CreationFeeUpdated(uint256 oldFee, uint256 newFee);

    constructor(
        address _verdToken,
        address _treasury,
        address initialOwner
    ) Ownable(initialOwner) {
        verdToken = _verdToken;
        treasury  = _treasury;
    }

    /**
     * @notice Create a new prediction market.
     * @param question        Human-readable question e.g. "Will AAPL beat Q2 earnings?"
     * @param resolutionTime  Unix timestamp when the market resolves
     * @param oracle          Chainlink feed or DisputeModule address
     * @param targetPrice     Price threshold for auto-resolution (0 = subjective market)
     */
    function createMarket(
        string  calldata question,
        uint256 resolutionTime,
        address oracle,
        int256  targetPrice
    ) external returns (address market) {
        require(bytes(question).length > 0,       "Factory: empty question");
        require(resolutionTime > block.timestamp,  "Factory: resolution in past");
        require(oracle != address(0),              "Factory: zero oracle");

        // Burn creation fee from caller
        IVerdToken(verdToken).burnFrom(msg.sender, creationFee);

        PredictionMarket pm = new PredictionMarket(
            verdToken,
            treasury,
            msg.sender,
            question,
            resolutionTime,
            oracle,
            targetPrice
        );

        market = address(pm);
        allMarkets.push(market);
        isMarket[market] = true;
        creatorMarkets[msg.sender].push(market);

        emit MarketCreated(market, msg.sender, question, resolutionTime, oracle);
    }

    function totalMarkets() external view returns (uint256) {
        return allMarkets.length;
    }

    function getCreatorMarkets(address creator) external view returns (address[] memory) {
        return creatorMarkets[creator];
    }

    function setCreationFee(uint256 newFee) external onlyOwner {
        emit CreationFeeUpdated(creationFee, newFee);
        creationFee = newFee;
    }

    function setTreasury(address newTreasury) external onlyOwner {
        treasury = newTreasury;
    }
}

interface IVerdToken {
    function burnFrom(address account, uint256 amount) external;
}
