import { useEffect, useState } from "react";
import { Avatar, Button, Divider, Input, List, Spin, Tabs, Tooltip } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { ethers } from "ethers";
import axios from "axios";
import { CHAINS_CONFIG } from "../chains";
import {
  deriveSolanaAddress,
  getSolanaBalance,
  isSolanaAddress,
  parseSolToLamports,
  sendSolana,
} from "../solana";

const API_URL = process.env.REACT_APP_API_URL || "";

function formatBalance(value, decimals = 18) {
  try {
    const formatted = ethers.formatUnits(value ?? 0, Number(decimals) || 18);
    const [whole, fraction = ""] = formatted.split(".");
    const trimmed = fraction.replace(/0+$/, "").slice(0, 6);
    const wholeWithCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return trimmed ? `${wholeWithCommas}.${trimmed}` : wholeWithCommas;
  } catch {
    return "0";
  }
}

function describeSendError(err) {
  const raw = err.shortMessage || err.reason || err.message || "";
  const first = String(raw).split(" (")[0].split("\n")[0];
  if (!first || /private key|mnemonic|seed phrase/i.test(first)) {
    return "Transaction failed.";
  }
  if (/missing revert data/i.test(first)) {
    return "The network rejected the transaction. Check the balance and amount.";
  }
  return first;
}

function shorten(address) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function WalletView({ wallet, setWallet, seedPhrase, selectedChain }) {
  const chain = CHAINS_CONFIG[selectedChain];
  const isSolana = chain?.family === "solana";
  const solanaAddress = isSolana && seedPhrase ? deriveSolanaAddress(seedPhrase) : null;
  const activeAddress = isSolana ? solanaAddress : wallet;
  const [balance, setBalance] = useState("0");
  const [tokens, setTokens] = useState([]);
  const [nfts, setNfts] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const [warning, setWarning] = useState(null);
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(null);
  const [txHash, setTxHash] = useState(null);

  useEffect(() => {
    if (!chain || !activeAddress) return undefined;
    let cancelled = false;

    async function load() {
      setFetching(true);
      setError(null);
      setWarning(null);
      setTokens([]);
      setNfts([]);
      setTxHash(null);

      if (isSolana) {
        try {
          const lamports = await getSolanaBalance(chain.rpcUrl, activeAddress);
          if (!cancelled) setBalance(String(lamports));
        } catch {
          if (!cancelled) setError("Could not reach Solana.");
        } finally {
          if (!cancelled) setFetching(false);
        }

        return;
      }

      try {
        const provider = new ethers.JsonRpcProvider(chain.rpcUrl);
        const native = await provider.getBalance(activeAddress);
        if (!cancelled) setBalance(native.toString());
      } catch {
        if (!cancelled) setError("Could not reach this network.");
      } finally {
        if (!cancelled) setFetching(false);
      }

      try {
        const res = await axios.get(`${API_URL}/getTokens`, {
          params: { userAddress: activeAddress, chain: selectedChain },
          timeout: 8000,
        });
        if (cancelled) return;
        if (res.data.nativeBalance) setBalance(res.data.nativeBalance);
        setTokens(res.data.tokens || []);
        setNfts((res.data.nfts || []).filter((nft) => nft.image));
        setWarning(res.data.warning || null);
        setError(null);
      } catch {
        if (!cancelled) {
          setWarning("Token service is offline. Showing the native balance only.");
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [activeAddress, selectedChain, chain, isSolana]);

  function logout() {
    setWallet(null);
  }

  async function sendNative() {
    setSendError(null);
    setTxHash(null);
    if (!seedPhrase) {
      setSendError("Sign in with your seed phrase to send.");
      return;
    }
    const recipient = to.trim();
    const validRecipient = isSolana
      ? isSolanaAddress(recipient)
      : ethers.isAddress(recipient);
    if (!validRecipient) {
      setSendError("Enter a valid recipient address.");
      return;
    }
    let value;
    try {
      value = isSolana ? parseSolToLamports(amount) : ethers.parseEther(amount.trim());
    } catch {
      setSendError("Enter a valid amount.");
      return;
    }
    const amountIsPositive = typeof value === "bigint" ? value > 0n : value > 0;
    if (!amountIsPositive) {
      setSendError("Enter an amount greater than zero.");
      return;
    }

    setSending(true);
    try {
      if (isSolana) {
        const signature = await sendSolana({
          rpcUrl: chain.rpcUrl,
          phrase: seedPhrase,
          to: recipient,
          lamports: value,
        });
        setTxHash(signature);
        setTo("");
        setAmount("");
        const lamports = await getSolanaBalance(chain.rpcUrl, activeAddress);
        setBalance(String(lamports));
        return;
      }

      const provider = new ethers.JsonRpcProvider(chain.rpcUrl);
      const available = await provider.getBalance(activeAddress);
      if (available < value) {
        setSendError(`Not enough ${chain.ticker} for this amount.`);
        return;
      }
      const signer = ethers.Wallet.fromPhrase(seedPhrase).connect(provider);
      const tx = await signer.sendTransaction({
        to: ethers.getAddress(recipient),
        value,
      });
      setTxHash(tx.hash);
      setTo("");
      setAmount("");
      const native = await provider.getBalance(activeAddress);
      setBalance(native.toString());
    } catch (err) {
      setSendError(describeSendError(err));
    } finally {
      setSending(false);
    }
  }

  const tokenRows = [
    {
      key: "native",
      symbol: chain?.ticker,
      name: chain?.name,
      balance,
      decimals: chain?.decimals || 18,
    },
    ...tokens.map((token) => ({
      key: token.tokenAddress || token.symbol,
      ...token,
    })),
  ];

  return (
    <div className="content">
      <div className="logoutButton" onClick={logout}>
        <LogoutOutlined />
      </div>
      <Tooltip title={activeAddress || "Sign in with your seed phrase to use Solana."}>
        <div className="walletName">
          {activeAddress ? shorten(activeAddress) : "Solana address unavailable"}
        </div>
      </Tooltip>
      {fetching ? (
        <Spin />
      ) : (
        <h2 style={{ fontSize: 28, marginBottom: 0 }}>
          {formatBalance(balance)} {chain?.ticker}
        </h2>
      )}
      {error && <p style={{ color: "red" }}>{error}</p>}
      <div className="sendRow">
        <Input
          placeholder="Recipient address"
          value={to}
          onChange={(event) => setTo(event.target.value)}
          disabled={!seedPhrase || !activeAddress || sending}
        />
      </div>
      <div className="sendRow">
        <Input
          placeholder={`Amount (${chain?.ticker || ""})`}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          disabled={!seedPhrase || !activeAddress || sending}
        />
        <Button
          type="primary"
          onClick={sendNative}
          loading={sending}
          disabled={!seedPhrase || !activeAddress}
        >
          Send
        </Button>
      </div>
      {!seedPhrase && <p>Sign in with your seed phrase to send.</p>}
      {sendError && <p style={{ color: "red" }}>{sendError}</p>}
      {txHash && (
        <a
          href={`${chain.explorerUrl}${txHash}${chain.explorerQuery || ""}`}
          target="_blank"
          rel="noreferrer"
        >
          {shorten(txHash)}
        </a>
      )}
      <Divider />
      <div className="walletView">
        <Tabs
          defaultActiveKey="tokens"
          items={[
            {
              key: "tokens",
              label: "Tokens",
              children: (
                <>
                  {warning && <p>{warning}</p>}
                  <List
                    dataSource={tokenRows}
                    renderItem={(item) => (
                      <List.Item>
                        <List.Item.Meta
                          avatar={
                            <Avatar src={item.logo}>
                              {item.symbol?.[0] || "?"}
                            </Avatar>
                          }
                          title={item.symbol || "Token"}
                          description={item.name}
                        />
                        <div>{formatBalance(item.balance, item.decimals)}</div>
                      </List.Item>
                    )}
                  />
                </>
              ),
            },
            {
              key: "nfts",
              label: "NFTs",
              children:
                nfts.length === 0 ? (
                  <p>No NFTs found for this address.</p>
                ) : (
                  nfts.map((nft) => (
                    <img
                      key={nft.id}
                      className="nftImage"
                      src={nft.image}
                      alt={nft.name}
                    />
                  ))
                ),
            },
          ]}
        />
      </div>
    </div>
  );
}

export default WalletView;
