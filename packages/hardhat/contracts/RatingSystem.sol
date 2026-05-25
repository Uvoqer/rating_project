// SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

contract RatingSystem {
    address public owner;
    mapping(address => uint256) private points;

    event PointsAdded(address indexed user, uint256 amount, uint256 newTotal);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not the owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function getPoints(address user) public view returns (uint256) {
        return points[user];
    }

    function getLevel(address user) public view returns (uint256) {
        return points[user] / 100;
    }

    function addPoints(address user, uint256 amount) public onlyOwner {
        require(amount > 0, "Amount must be positive");
        points[user] += amount;
        emit PointsAdded(user, amount, points[user]);
    }

    function resetPoints(address user) public onlyOwner {
        points[user] = 0;
    }
}
