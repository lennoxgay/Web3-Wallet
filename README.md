# Web3 Wallet

Small wallet UI. It creates or recovers a wallet from a seed phrase, then shows the native balance for Ethereum, Sepolia, Polygon, Avalanche, and Solana. Solana uses the same phrase, on the standard path m/44'/501'/0'/0'.

The wallet can send the chain's native coin. The seed phrase stays in this browser so it can sign: `chrome.storage.local` in the extension, and `sessionStorage` in the browser. Logout deletes it. Anyone who can open this browser profile can spend the funds, so use a wallet you can afford to lose.

![Wallet screen showing a Solana balance, send form, and token list](docs/wallet.png)

The screen shows the address, the native balance, a send form, and the token list. The chain menu switches between Ethereum, Sepolia, Polygon, Avalanche, Solana, and Solana Devnet.

## Run the wallet

```bash
cd Wallets/mwallet
npm install
npm start
```

Open http://localhost:3000.

## Optional token and NFT API

Native balances come from public RPCs and do not need a key. ERC-20 tokens and NFTs are loaded from the backend when a Moralis key is set.

```bash
cd Wallets/backend
npm install
copy .env.example .env
```

Put your key in `.env` as `MORALIS_KEY`, then:

```bash
npm start
```

The API listens on port 3001. The React dev server proxies `/getTokens` to it. Without a key, the wallet still shows the native balance.

## Chrome extension

The same app loads as an unpacked Manifest V3 extension. The popup keeps the seed phrase in `chrome.storage.local`.

```bash
cd Wallets/mwallet
npm install
npm run build
```

In Chrome, open `chrome://extensions`, turn on Developer mode, choose Load unpacked, and select the `Wallets/mwallet/build` folder. Pin M'Wallet and open it from the toolbar. Rebuild and click Reload on that page after code changes.
