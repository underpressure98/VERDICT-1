// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title  DisputeModule
 * @notice UMA-style optimistic dispute resolution for subjective markets.
 *
 *  Flow:
 *    1. Proposer submits a result → 48h challenge window opens
 *    2. Anyone can dispute by burning DISPUTE_BOND $VERD
 *    3. If undisputed after 48h → result is finalized on the market
 *    4. If disputed → owner (council) calls resolveDispute() with the correct result
 */
contract DisputeModule is Ownable {

    uint256 public constant CHALLENGE_WINDOW = 48 hours;
    uint256 public constant DISPUTE_BOND     = 500 * 1e18; // 500 $VERD

    enum ProposalStatus { PENDING, FINALIZED, DISPUTED, RESOLVED }

    struct Proposal {
        address         market;
        uint8           result;         // 0 = YES, 1 = NO
        address         proposer;
        uint256         proposedAt;
        ProposalStatus  status;
        address         disputer;
    }

    address public verdToken;
    mapping(bytes32 => Proposal) public proposals;

    event ResultProposed(bytes32 indexed id, address indexed market, uint8 result, address proposer);
    event ResultDisputed(bytes32 indexed id, address indexed disputer);
    event ResultFinalized(bytes32 indexed id, uint8 result);
    event DisputeResolved(bytes32 indexed id, uint8 finalResult, address winner);

    constructor(address _verdToken, address initialOwner) Ownable(initialOwner) {
        verdToken = _verdToken;
    }

    /// @notice Propose a resolution for a subjective market
    function proposeResult(address market, uint8 result)
        external
        returns (bytes32 id)
    {
        require(result <= 1, "Dispute: invalid result");
        id = keccak256(abi.encodePacked(market, block.timestamp, msg.sender));

        proposals[id] = Proposal({
            market:     market,
            result:     result,
            proposer:   msg.sender,
            proposedAt: block.timestamp,
            status:     ProposalStatus.PENDING,
            disputer:   address(0)
        });

        emit ResultProposed(id, market, result, msg.sender);
    }

    /// @notice Dispute a pending proposal within the challenge window
    function dispute(bytes32 id) external {
        Proposal storage p = proposals[id];
        require(p.status == ProposalStatus.PENDING,                         "Dispute: not pending");
        require(block.timestamp < p.proposedAt + CHALLENGE_WINDOW,          "Dispute: window closed");

        IVerdToken(verdToken).burnFrom(msg.sender, DISPUTE_BOND);

        p.status   = ProposalStatus.DISPUTED;
        p.disputer = msg.sender;

        emit ResultDisputed(id, msg.sender);
    }

    /// @notice Finalize undisputed proposal after challenge window
    function finalize(bytes32 id) external {
        Proposal storage p = proposals[id];
        require(p.status == ProposalStatus.PENDING,                         "Dispute: not pending");
        require(block.timestamp >= p.proposedAt + CHALLENGE_WINDOW,         "Dispute: window still open");

        p.status = ProposalStatus.FINALIZED;

        IPredictionMarket(p.market).resolveManual(
            p.result == 0
                ? IPredictionMarket.Side.YES
                : IPredictionMarket.Side.NO
        );

        emit ResultFinalized(id, p.result);
    }

    /// @notice Council resolves a disputed proposal
    function resolveDispute(bytes32 id, uint8 finalResult) external onlyOwner {
        Proposal storage p = proposals[id];
        require(p.status == ProposalStatus.DISPUTED, "Dispute: not disputed");
        require(finalResult <= 1,                     "Dispute: invalid result");

        p.status = ProposalStatus.RESOLVED;

        // Reward disputer if they were correct, else reward proposer
        address winner = (finalResult != p.result) ? p.disputer : p.proposer;

        IPredictionMarket(p.market).resolveManual(
            finalResult == 0
                ? IPredictionMarket.Side.YES
                : IPredictionMarket.Side.NO
        );

        emit DisputeResolved(id, finalResult, winner);
    }
}

interface IVerdToken {
    function burnFrom(address account, uint256 amount) external;
}

interface IPredictionMarket {
    enum Side { YES, NO }
    function resolveManual(Side result) external;
}
