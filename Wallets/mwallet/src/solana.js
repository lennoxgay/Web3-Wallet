/* global BigInt */
import { HDKey } from "micro-ed25519-hdkey";
import { mnemonicToSeedSync } from "@scure/bip39";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";

const DERIVATION_PATH = "m/44'/501'/0'/0'";
const FEE_LAMPORTS = 5000;

export function solanaKeypairFromPhrase(phrase) {
  const seed = mnemonicToSeedSync(phrase.trim().replace(/\s+/g, " "));
  const derived = HDKey.fromMasterSeed(seed).derive(DERIVATION_PATH);
  return Keypair.fromSeed(derived.privateKey);
}

export function deriveSolanaAddress(phrase) {
  return solanaKeypairFromPhrase(phrase).publicKey.toBase58();
}

export function isSolanaAddress(value) {
  try {
    // eslint-disable-next-line no-new
    new PublicKey(value.trim());
    return true;
  } catch {
    return false;
  }
}

export function parseSolToLamports(amount) {
  const text = amount.trim();
  if (!/^\d+(\.\d{1,9})?$/.test(text)) {
    throw new Error("Enter a valid amount.");
  }
  const [whole, fraction = ""] = text.split(".");
  const frac = (fraction + "000000000").slice(0, 9);
  const lamports = BigInt(whole) * 1000000000n + BigInt(frac);
  if (lamports <= 0n || lamports > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("Enter a valid amount.");
  }
  return lamports;
}

export async function getSolanaBalance(rpcUrl, address) {
  const connection = new Connection(rpcUrl, "confirmed");
  return connection.getBalance(new PublicKey(address));
}

export async function sendSolana({ rpcUrl, phrase, to, lamports }) {
  const connection = new Connection(rpcUrl, "confirmed");
  const from = solanaKeypairFromPhrase(phrase);
  const available = await connection.getBalance(from.publicKey);
  if (BigInt(available) < lamports + BigInt(FEE_LAMPORTS)) {
    throw new Error("Not enough SOL for this amount and the network fee.");
  }

  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");
  const transaction = new Transaction({
    feePayer: from.publicKey,
    blockhash,
    lastValidBlockHeight,
  }).add(
    SystemProgram.transfer({
      fromPubkey: from.publicKey,
      toPubkey: new PublicKey(to),
      lamports: Number(lamports),
    })
  );

  const signature = await connection.sendTransaction(transaction, [from]);
  await connection.confirmTransaction(
    { signature, blockhash, lastValidBlockHeight },
    "confirmed"
  );
  return signature;
}
