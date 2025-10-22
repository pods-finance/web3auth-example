import { FormEvent } from "react";
import { useWaitForTransactionReceipt, useSendTransaction, BaseError, useSignTypedData, useReadContract, useSimulateContract } from "wagmi";
import { Hex, parseEther } from "viem";
import { sendGnosisSafeTransaction, populateSafeTransaction, clientToProvider, useEthersProvider } from "../utils/sendGnosisSafeTransaction";
import { rpc } from "viem/utils";
import { useWeb3Auth } from '@web3auth/modal/react'

const transactions = [
		{
			"to": "0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf",
			"value": "0",
			"data": "0xa9059cbb0000000000000000000000005900efdd79bc1541cf1f9fd0f56c0a86919443030000000000000000000000000000000000000000000000000000000000000001",
			"chainId": "8453"
		},
		{
			"to": "0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf",
			"value": "0",
			"data": "0x095ea7b3000000000000000000000000543257ef2161176d7c8cd90ba65c2d4caef5a79600000000000000000000000000000000000000000000000000000000000003e7"
		},
		{
			"to": "0x543257eF2161176D7C8cD90BA65C2d4CaEF5a796",
			"value": "0",
			"data": "0x6e553f6500000000000000000000000000000000000000000000000000000000000003e70000000000000000000000007be941c1fb3d766e0873af827757165c5c564c12"
		},
		{
			"to": "0xF2ACF0eeB09bc872EeC8077BB1BD4602D0BEeb6F",
			"value": "0",
			"data": "0xa91f4f4e0000000000000000000000007be941c1fb3d766e0873af827757165c5c564c12000000000000000000000000000000000000000000000000000000000000004000000000000000000000000000000000000000000000000000000000000000800000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000003e800000000000000000000000000000000000000000000000000000000000003e7",
			"chainId": "8453"
		}
	]

export function SendTransaction() {
  const { data: hash, error, isPending, sendTransaction } = useSendTransaction()
  const { web3Auth } = useWeb3Auth()
  console.log(web3Auth?.accountAbstractionProvider)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const accountAbstractionProvider = web3Auth?.accountAbstractionProvider
// Use the same accountAbstractionProvider we created earlier.
const bundlerClient = accountAbstractionProvider?.bundlerClient
const smartAccount = accountAbstractionProvider?.smartAccount

const userOpHash = await bundlerClient?.sendUserOperation({
  account: smartAccount,
  calls: transactions
})

// Retrieve user operation receipt
const receipt = await bundlerClient?.waitForUserOperationReceipt({
  hash: userOpHash,
})

const transactionHash = receipt?.receipt.transactionHash
console.log('Transaction Hash:', transactionHash)
  }

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    })

  return (
    <div>
      <h2>Send Transaction</h2>
      <form onSubmit={submit}>
        <input name="address" placeholder="Address" required />
        <input
          name="value"
          placeholder="Amount (ETH)"
          type="number"
          step="0.000000001"
          required
        />
        <button disabled={isPending} type="submit">
          {isPending ? 'Confirming...' : 'Send'}
        </button>
      </form>
      {hash && <div>Transaction Hash: {hash}</div>}
      {isConfirming && 'Waiting for confirmation...'}
      {isConfirmed && 'Transaction confirmed.'}
      {error && (
        <div>Error: {(error as BaseError).shortMessage || error.message}</div>
      )}
    </div>
  )
}