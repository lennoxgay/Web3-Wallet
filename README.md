# Web3 Wallet

Small Ethereum wallet UI. It creates or recovers a wallet from a seed phrase, then shows the native balance for Ethereum, Sepolia, Polygon, and Avalanche.

The wallet can send the chain's native coin. The seed phrase stays in this browser so it can sign: `chrome.storage.local` in the extension, and `sessionStorage` in the browser. Logout deletes it. Anyone who can open this browser profile can spend the funds, so use a wallet you can afford to lose.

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

## Extension

`Wallets/mwallet/public/manifest.json` is a Chrome extension manifest. Build with `npm run build` inside `Wallets/mwallet`, then load the `build` folder as an unpacked extension.
