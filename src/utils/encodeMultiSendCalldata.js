import { ethers } from 'ethers'
const MULTISEND_ADDRESS = '0x38869bf66a61cF6bDB996A6aE40D5853Fd43B526'

const OperationType = {
  CALL: 0n,
  DELEGATE_CALL: 1n
}

function encodeMultiSendCalldata (transactions) {
    const MULTISEND_ABI = [
      'function multiSend(bytes transactions)'
    ]
    const MultiSend = new ethers.Interface(MULTISEND_ABI)
    let encoded = '0x'

    for (const tx of transactions) {
      const data = ethers.toBeArray(tx.data)
      const encodedTransaction = ethers.solidityPacked(
        ['uint8', 'address', 'uint256', 'uint256', 'bytes'],
        [tx.operationType || OperationType.CALL, tx.to, BigInt(tx.value), BigInt(data.length), tx.data]
      )
      encoded += encodedTransaction.slice(2)
    }

    return MultiSend.encodeFunctionData('multiSend', [encoded])
  }

  export { encodeMultiSendCalldata }