// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title  VerdToken
 * @notice Native $VERD token — deflationary by design.
 *         Burned on predictions, minted on wins.
 */
contract VerdToken is ERC20, Ownable {

    uint256 public constant MAX_SUPPLY = 100_000_000 * 1e18;
    uint256 public totalBurned;

    mapping(address => bool) public minters;

    event MinterAdded(address indexed minter);
    event MinterRemoved(address indexed minter);
    event TokensBurned(address indexed from, uint256 amount);
    event TokensMinted(address indexed to,   uint256 amount);

    modifier onlyMinter() {
        require(minters[msg.sender], "VerdToken: not a minter");
        _;
    }

    constructor(address initialOwner)
        ERC20("VERDICT", "VERD")
        Ownable(initialOwner)
    {
        _mint(initialOwner, MAX_SUPPLY);
    }

    /// @notice Burn tokens from a user on bet placement
    function burnFrom(address account, uint256 amount) external onlyMinter {
        _burn(account, amount);
        totalBurned += amount;
        emit TokensBurned(account, amount);
    }

    /// @notice Mint reward tokens to a winner (reputation multiplier applied off-chain)
    function mintReward(address to, uint256 amount) external onlyMinter {
        require(totalSupply() + amount <= MAX_SUPPLY, "VerdToken: max supply exceeded");
        _mint(to, amount);
        emit TokensMinted(to, amount);
    }

    function addMinter(address minter) external onlyOwner {
        minters[minter] = true;
        emit MinterAdded(minter);
    }

    function removeMinter(address minter) external onlyOwner {
        minters[minter] = false;
        emit MinterRemoved(minter);
    }

    /// @notice Circulating supply after burns
    function circulatingSupply() external view returns (uint256) {
        return totalSupply();
    }
}
