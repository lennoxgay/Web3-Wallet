const express = require("express");
const Moralis = require("moralis").default;
const { ethers } = require("ethers");
const cors = require("cors");
require("dotenv").config();
const { CHAINS_CONFIG } = require("./chains");

const app = express();
const port = process.env.PORT || 3001;
let moralisReady = false;

app.use(
  cors({
    origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
  })
);
app.use(express.json());

function asList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.result)) return payload.result;
  return [];
}

app.get("/getTokens", async (req, res) => {
  const { userAddress, chain } = req.query;
  const chainInfo = CHAINS_CONFIG[chain];

  if (!userAddress || !chainInfo) {
    return res
      .status(400)
      .json({ error: "userAddress and a supported chain are required" });
  }

  let address;
  try {
    address = ethers.getAddress(userAddress);
  } catch {
    return res.status(400).json({ error: "Invalid address" });
  }

  let nativeBalance = "0";
  try {
    const provider = new ethers.JsonRpcProvider(chainInfo.rpcUrl);
    nativeBalance = (await provider.getBalance(address)).toString();
  } catch (err) {
    console.error("Native balance lookup failed:", err.message);
  }

  if (!moralisReady) {
    return res.status(200).json({
      nativeBalance,
      tokens: [],
      nfts: [],
      warning: "MORALIS_KEY is not set. Only the native balance is available.",
    });
  }

  try {
    const [tokenRes, nftRes] = await Promise.all([
      Moralis.EvmApi.token.getWalletTokenBalances({ address, chain }),
      Moralis.EvmApi.nft.getWalletNFTs({ address, chain, limit: 20 }),
    ]);

    const tokens = asList(tokenRes.raw).map((token) => ({
      symbol: token.symbol,
      name: token.name,
      balance: token.balance,
      decimals: Number(token.decimals ?? 18),
      logo: token.logo || token.thumbnail || null,
      tokenAddress: token.token_address,
    }));

    const nfts = asList(nftRes.raw)
      .map((nft) => ({
        id: `${nft.token_address}-${nft.token_id}`,
        name: nft.normalized_metadata?.name || nft.name || "NFT",
        image: nft.normalized_metadata?.image || null,
      }))
      .filter((nft) => nft.image);

    return res.status(200).json({ nativeBalance, tokens, nfts });
  } catch (err) {
    console.error("Moralis lookup failed:", err.message);
    return res.status(200).json({
      nativeBalance,
      tokens: [],
      nfts: [],
      warning: "Token lookup failed. Native balance is still shown.",
    });
  }
});

async function start() {
  if (process.env.MORALIS_KEY) {
    try {
      await Moralis.start({ apiKey: process.env.MORALIS_KEY });
      moralisReady = true;
    } catch (err) {
      console.error("Moralis failed to start:", err.message);
    }
  } else {
    console.warn("MORALIS_KEY is not set. Token and NFT lookups are disabled.");
  }

  app.listen(port, () => {
    console.log(`Listening for API Calls on ${port}`);
  });
}

start();
