// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title  Treasury
 * @notice Collects 50% of protocol fees and manages distribution.
 */
contract Treasury is Ownable, ReentrancyGuard {

    address public verdToken;
    uint256 public totalCollected;

    event FeeReceived(address indexed from, uint256 amount);
    event Withdrawn(address indexed to, uint256 amount);

    constructor(address _verdToken, address initialOwner) Ownable(initialOwner) {
        verdToken = _verdToken;
    }

    function getBalance() external view returns (uint256) {
        return IERC20(verdToken).balanceOf(address(this));
    }

    function withdraw(address to, uint256 amount) external onlyOwner nonReentrant {
        require(to != address(0), "Treasury: zero address");
        IERC20(verdToken).transfer(to, amount);
        emit Withdrawn(to, amount);
    }
}

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}
