 import { encodeMultiSendCalldata } from "./encodeMultiSendCalldata"
import { useMemo } from 'react'
import { signTypedData } from '@wagmi/core'
import { useClient } from 'wagmi'
import { createPublicClient, http, getContract, encodeFunctionData, hexToSignature, concatHex, toHex, zeroAddress } from 'viem'

const MULTISEND_ADDRESS = '0x38869bf66a61cF6bDB996A6aE40D5853Fd43B526'

const SAFE_ABI = [
  {
    inputs: [],
    name: 'VERSION',
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'nonce',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'value', type: 'uint256' },
      { name: 'data', type: 'bytes' },
      { name: 'operation', type: 'uint8' },
      { name: 'safeTxGas', type: 'uint256' },
      { name: 'baseGas', type: 'uint256' },
      { name: 'gasPrice', type: 'uint256' },
      { name: 'gasToken', type: 'address' },
      { name: 'refundReceiver', type: 'address' },
      { name: 'signatures', type: 'bytes' }
    ],
    name: 'execTransaction',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'payable',
    type: 'function'
  },
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'value', type: 'uint256' },
      { name: 'data', type: 'bytes' },
      { name: 'operation', type: 'uint8' },
      { name: 'safeTxGas', type: 'uint256' },
      { name: 'baseGas', type: 'uint256' },
      { name: 'gasPrice', type: 'uint256' },
      { name: 'gasToken', type: 'address' },
      { name: 'refundReceiver', type: 'address' },
      { name: 'nonce', type: 'uint256' }
    ],
    name: 'getTransactionHash',
    outputs: [{ name: '', type: 'bytes32' }],
    stateMutability: 'view',
    type: 'function'
  }
]

const OperationType = {
  CALL: 0n,
  DELEGATE_CALL: 1n
}
 /**
   * Sends transactions through a Gnosis Safe using execTransaction.
   * @param {string} safeAddress - Gnosis Safe contract address.
   * @param {Signer} signer - Ethers signer.
   * @param {TransactionLike[]} transactions - Transactions to bundle.
   * @returns {Promise<any>} Exec transaction response.
   */
  async function sendGnosisSafeTransaction (safeAddress, transactions, nonce) {
    let to, value, calldata, operationType, message

    if (transactions.length === 0) {
      console.log('No transactions to execute')
    } else if (transactions.length === 1) {
      console.log('Executing single transaction')
      const transaction = transactions[0]
      to = transaction.to
      value = transaction.value
      calldata = transaction.data
      operationType = OperationType.CALL
    } else {
      console.log('Executing multiple transactions')
      to = MULTISEND_ADDRESS
      value = 0
      calldata = encodeMultiSendCalldata(transactions)
      operationType = OperationType.DELEGATE_CALL
    }
   
    message = {
      to,
      value,
      data: calldata,
      operation: operationType,
      safeTxGas: 0,
      baseGas: 0,
      gasPrice: 0,
      gasToken: zeroAddress,
      refundReceiver: zeroAddress,
      nonce: nonce.toString()
    }

    return message
  }

async function populateSafeTransaction(safeAddress, rawSignature, message, rpcURL, chainId) {
    console.log('Populating Safe Transaction...')
    console.log('rpcURL', rpcURL)

    // Create a viem public client
    const publicClient = createPublicClient({
      transport: http(rpcURL)
    })

    console.log('Provider to populate:', publicClient)

    // Get current block
    const currentBlock = await publicClient.getBlock({ blockTag: 'latest' })
    console.log('Current Block:', currentBlock)

    // Parse signature from rawSignature
    const signature = hexToSignature(rawSignature)

    // Pack signature in the format expected by Safe (r, s, v)
    const packedSignature = concatHex([
      signature.r,
      signature.s,
      toHex(signature.v, { size: 1 }) // v as a single byte
    ])

    // Encode the function data for execTransaction
    const data = encodeFunctionData({
      abi: SAFE_ABI,
      functionName: 'execTransaction',
      args: [
        message.to,
        message.value,
        message.data,
        message.operation,
        0n,
        0n,
        0n,
        zeroAddress,
        zeroAddress,
        packedSignature
      ]
    })

    // Return transaction request object in the format expected
    return {
      to: safeAddress,
      data: data,
      value: 0n
    }
  }

 

function clientToProvider(client) {
  const { chain, transport } = client
  const network = {
    chainId: chain.id,
    name: chain.name,
    ensAddress: chain.contracts?.ensRegistry?.address,
  }
  return transport.url
}

/** Action to convert a viem Client to an ethers.js Provider. */
function useEthersProvider({ chainId } = {}) {
  const client = useClient({ chainId })
  return clientToProvider(client)
}

export { sendGnosisSafeTransaction, populateSafeTransaction, useEthersProvider, clientToProvider }

