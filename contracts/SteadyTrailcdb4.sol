// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {MessageHashUtils} from "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

import {GoodBuildContext} from "./goodbuild/GoodBuildContext.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

error AlreadySetUp();
error NotForThisWallet();
error CheckTheDetails();
error NotOpenRightNow();
error AlreadyDone();
error NothingToCollect();

abstract contract StudioApp is ReentrancyGuard, GoodBuildContext {
    using SafeERC20 for IERC20;

    IERC20 public immutable gd;
    /// The person this app belongs to: their own wallet, passed in, because GoodBuild's daily contract deploys it.
    address public publisher;
    /// G$ this app holds for people. Never more than its balance.
    uint256 public held;

    event MoneyIn(address indexed from, uint256 amount);
    event MoneyOut(address indexed to, uint256 amount);

    constructor(IERC20 gd_, address publisher_) {
        gd = gd_;
        if (publisher_ != address(0)) _start(publisher_);
    }

    /// Runs only while a pointer to the master is being created: a contract has no code until its creation ends.
    function setUp(address publisher_) external {
        if (address(this).code.length != 0 || publisher_ == address(0)) revert AlreadySetUp();
        _start(publisher_);
    }

    function _start(address publisher_) private {
        publisher = publisher_;
        _begin();
    }

    function _begin() internal virtual {}

    modifier onlyPublisher() {
        if (_msgSender() != publisher) revert NotForThisWallet();
        _;
    }

    function _take(uint256 amount) internal {
        if (amount == 0) revert CheckTheDetails();
        held += amount;
        emit MoneyIn(_msgSender(), amount);
        gd.safeTransferFrom(_msgSender(), address(this), amount);
    }

    function _give(address to, uint256 amount) internal {
        if (amount == 0) return;
        held -= amount;
        emit MoneyOut(to, amount);
        gd.safeTransfer(to, amount);
    }

    function _words(string calldata text) internal pure {
        if (bytes(text).length == 0 || bytes(text).length > 96) revert CheckTheDetails();
    }

    /// Longer writing: a page, a pitch, a message.
    function _long(string calldata text) internal pure {
        if (bytes(text).length == 0 || bytes(text).length > 280) revert CheckTheDetails();
    }

    /// Which records a page holds, newest first: the place after its newest one, and how many it has.
    function _page(uint256 count, uint256 back, uint256 size) internal pure returns (uint256 top, uint256 shown) {
        top = back > count / size ? 0 : count - back * size;
        shown = _min(top, size);
    }

    function _pages(uint256 count, uint256 size) internal pure returns (uint256) { return count == 0 ? 1 : (count + size - 1) / size; }

    function _min(uint256 a, uint256 b) internal pure returns (uint256) {
        return a < b ? a : b;
    }
}

contract SteadyTrailcdb4 is StudioApp {
    constructor(IERC20 gd_, address publisher_) StudioApp(gd_, publisher_) {}

    error FindTheOnesBeforeIt();

    struct Trail { uint256 id; address maker; string name; string[4] clues; address[4] keys; uint256 prize; uint256 winners; uint256 finished; uint256 made; bool closed; }
    struct Look { uint256 time; uint256 trails; uint256 finds; uint256 found; Trail trail; address[] finishers; }

    uint256 public finds;
    Trail[] private trails;
    mapping(uint256 => address[]) private finishers;
    mapping(uint256 => mapping(address => uint256)) public foundBy;

    /// words: the trail's name, then its four clues. Each key belongs to one printed code.
    function makeTrail(string[5] calldata words, address[4] calldata keys, uint256 prize, uint256 winners) external nonReentrant {
        if (trails.length != 0 && !trails[trails.length - 1].closed) revert NotOpenRightNow();
        if (winners == 0 || winners > 50) revert CheckTheDetails();
        for (uint256 i; i < 5; ++i) _words(words[i]);
        Trail storage trail = trails.push();
        trail.id = trails.length - 1;
        trail.name = words[0];
        for (uint256 i; i < 4; ++i) {
            if (keys[i] == address(0)) revert CheckTheDetails();
            trail.clues[i] = words[i + 1];
            trail.keys[i] = keys[i];
        }
        (trail.maker, trail.prize, trail.winners, trail.made) = (_msgSender(), prize, winners, block.timestamp);
        _take(prize);
    }

    /// What a printed code signs: it names the finder, so a find can't be copied from Celo.
    function findHash(uint256 id, uint256 spot, address who) public view returns (bytes32) { return keccak256(abi.encode(block.chainid, address(this), id, spot, who)); }

    function claimSpot(uint256 id, uint256 spot, bytes calldata signature) external nonReentrant {
        address me = _msgSender();
        if (id >= trails.length || trails[id].closed) revert NotOpenRightNow();
        Trail storage trail = trails[id];
        if (trail.maker == me || spot > 3) revert NotForThisWallet();
        if (foundBy[id][me] > spot) revert AlreadyDone();
        if (foundBy[id][me] < spot) revert FindTheOnesBeforeIt();
        if (ECDSA.recover(MessageHashUtils.toEthSignedMessageHash(findHash(id, spot, me)), signature) != trail.keys[spot]) revert CheckTheDetails();
        foundBy[id][me] = spot + 1;
        ++finds;
        if (spot != 3) return;
        ++trail.finished;
        finishers[id].push(me);
        if (trail.finished == trail.winners) trail.closed = true;
        _give(me, trail.prize / trail.winners);
    }

    function closeTrail(uint256 id) external nonReentrant {
        if (id >= trails.length || trails[id].maker != _msgSender()) revert NotForThisWallet();
        Trail storage trail = trails[id];
        if (trail.closed) revert AlreadyDone();
        if (block.timestamp < trail.made + 14 days) revert NotOpenRightNow();
        trail.closed = true;
        _give(trail.maker, trail.prize - trail.prize / trail.winners * trail.finished);
    }

    function look(address user) external view returns (Look memory v) {
        v.time = block.timestamp;
        v.trails = trails.length;
        v.finds = finds;
        if (trails.length == 0) return v;
        uint256 last = trails.length - 1;
        v.found = foundBy[last][user];
        v.trail = trails[last];
        v.finishers = finishers[last];
    }
}
