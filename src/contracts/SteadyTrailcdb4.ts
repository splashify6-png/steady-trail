// Platform-owned: written by GoodBuild from the compiled contract. Don't edit by hand.
import type { Address } from "viem";

export const SteadyTrailcdb4Abi = [
  {
    "inputs": [
      {
        "internalType": "contract IERC20",
        "name": "gd_",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "publisher_",
        "type": "address"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [],
    "name": "AlreadyDone",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "AlreadySetUp",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "CheckTheDetails",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ECDSAInvalidSignature",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "length",
        "type": "uint256"
      }
    ],
    "name": "ECDSAInvalidSignatureLength",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "bytes32",
        "name": "s",
        "type": "bytes32"
      }
    ],
    "name": "ECDSAInvalidSignatureS",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "FindTheOnesBeforeIt",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotForThisWallet",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotOpenRightNow",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ReentrancyGuardReentrantCall",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "token",
        "type": "address"
      }
    ],
    "name": "SafeERC20FailedOperation",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "MoneyIn",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "MoneyOut",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "spot",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "signature",
        "type": "bytes"
      }
    ],
    "name": "claimSpot",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      }
    ],
    "name": "closeTrail",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "spot",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "who",
        "type": "address"
      }
    ],
    "name": "findHash",
    "outputs": [
      {
        "internalType": "bytes32",
        "name": "",
        "type": "bytes32"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "finds",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "foundBy",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "gd",
    "outputs": [
      {
        "internalType": "contract IERC20",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "goodBuildTap",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "held",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "forwarder",
        "type": "address"
      }
    ],
    "name": "isTrustedForwarder",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "user",
        "type": "address"
      }
    ],
    "name": "look",
    "outputs": [
      {
        "components": [
          {
            "internalType": "uint256",
            "name": "time",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "trails",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "finds",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "found",
            "type": "uint256"
          },
          {
            "components": [
              {
                "internalType": "uint256",
                "name": "id",
                "type": "uint256"
              },
              {
                "internalType": "address",
                "name": "maker",
                "type": "address"
              },
              {
                "internalType": "string",
                "name": "name",
                "type": "string"
              },
              {
                "internalType": "string[4]",
                "name": "clues",
                "type": "string[4]"
              },
              {
                "internalType": "address[4]",
                "name": "keys",
                "type": "address[4]"
              },
              {
                "internalType": "uint256",
                "name": "prize",
                "type": "uint256"
              },
              {
                "internalType": "uint256",
                "name": "winners",
                "type": "uint256"
              },
              {
                "internalType": "uint256",
                "name": "finished",
                "type": "uint256"
              },
              {
                "internalType": "uint256",
                "name": "made",
                "type": "uint256"
              },
              {
                "internalType": "bool",
                "name": "closed",
                "type": "bool"
              }
            ],
            "internalType": "struct SteadyTrailcdb4.Trail",
            "name": "trail",
            "type": "tuple"
          },
          {
            "internalType": "address[]",
            "name": "finishers",
            "type": "address[]"
          }
        ],
        "internalType": "struct SteadyTrailcdb4.Look",
        "name": "v",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string[5]",
        "name": "words",
        "type": "string[5]"
      },
      {
        "internalType": "address[4]",
        "name": "keys",
        "type": "address[4]"
      },
      {
        "internalType": "uint256",
        "name": "prize",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "winners",
        "type": "uint256"
      }
    ],
    "name": "makeTrail",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "publisher",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "publisher_",
        "type": "address"
      }
    ],
    "name": "setUp",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as const;

/** Deployed addresses by chain id. Empty until you deploy. */
export const SteadyTrailcdb4Address: Partial<Record<number, Address>> = {
  "42220": "0x164d59aab5f6f1a49461dd981323f1f21f88fa73"
};
