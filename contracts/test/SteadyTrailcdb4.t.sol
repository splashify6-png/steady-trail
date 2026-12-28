// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test, Actor} from "@goodbuild/Test.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

interface PaymentObserver { function onFixturePayment() external; }

contract CallbackDollar is ERC20 {
    PaymentObserver private observer;
    uint256 public callbacks;

    constructor() ERC20("Test Dollar", "TEST") {}
    function mint(address to, uint256 amount) external { _mint(to, amount); }
    function observe(PaymentObserver next) external { observer = next; }

    function _update(address from, address to, uint256 amount) internal override {
        super._update(from, to, amount);
        PaymentObserver next = observer;
        if (address(next) != address(0)) {
            delete observer;
            ++callbacks;
            next.onFixturePayment();
        }
    }
}

import {SteadyTrailcdb4} from "../SteadyTrailcdb4.sol";

contract SteadyTrailcdb4Test is Test, PaymentObserver {
    CallbackDollar private gd;
    SteadyTrailcdb4 private app;
    Actor private guest;
    Actor private another;
    bool private nestedBlocked;

    function setUp() public {
        gd = new CallbackDollar();
        app = new SteadyTrailcdb4(gd, address(this));
        guest = newActor();
        another = newActor();
        gd.mint(address(this), 10000 ether);
        gd.mint(address(guest), 10000 ether);
        gd.approve(address(app), 10000 ether);
        
    }

    function testExploitUnauthorizedCall() public {
        app.makeTrail(["Run", "A", "B", "C", "D"], [address(5), address(6), address(7), address(8)], 100 ether, 2);
        expectRevert(guest, address(app), abi.encodeCall(app.claimSpot, (0, 0, new bytes(65))), "no code, no find");
        expectRevert(guest, address(app), abi.encodeCall(app.claimSpot, (0, 3, new bytes(65))), "spots go in order");
        expectRevert(guest, address(app), abi.encodeCall(app.closeTrail, (0)), "only the maker closes it");
        assertEq(app.held(), 100 ether, "the prize stays put");
    }

    function testExploitReentrancy() public {
        gd.observe(this);
        app.makeTrail(["Run", "A", "B", "C", "D"], [address(5), address(6), address(7), address(8)], 100 ether, 2);
        assertEq(gd.callbacks(), 1, "ERC20 observer ran during payment");
        assertTrue(nestedBlocked, "the nested operation was blocked");
        assertEq(app.held(), 100 ether, "one prize");
    }

    function onFixturePayment() external {
        require(msg.sender == address(gd));
        try app.makeTrail(["Run", "A", "B", "C", "D"], [address(5), address(6), address(7), address(8)], 100 ether, 2) {} catch { nestedBlocked = true; }
    }

    function testOwnerIsTheWalletPassedIn() public {
        assertEq(app.publisher(), address(this), "the wallet passed in is the publisher");
    }

    
}
