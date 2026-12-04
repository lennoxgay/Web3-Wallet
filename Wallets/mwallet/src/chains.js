const Ethereum = {
  id: "0x1",
  family: "evm",
  name: "Ethereum",
  rpcUrl: "https://ethereum-rpc.publicnode.com",
  ticker: "ETH",
  decimals: 18,
  explorerUrl: "https://etherscan.io/tx/",
};

const Sepolia = {
  id: "0xaa36a7",
  family: "evm",
  name: "Sepolia",
  rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com",
  ticker: "ETH",
  decimals: 18,
  explorerUrl: "https://sepolia.etherscan.io/tx/",
};

const Polygon = {
  id: "0x89",
  family: "evm",
  name: "Polygon",
  rpcUrl: "https://polygon-bor-rpc.publicnode.com",
  ticker: "POL",
  decimals: 18,
  explorerUrl: "https://polygonscan.com/tx/",
};

const Avalanche = {
  id: "0xa86a",
  family: "evm",
  name: "Avalanche",
  rpcUrl: "https://avalanche-c-chain-rpc.publicnode.com",
  ticker: "AVAX",
  decimals: 18,
  explorerUrl: "https://snowtrace.io/tx/",
};

const Solana = {
  id: "solana",
  family: "solana",
  name: "Solana",
  rpcUrl: "https://solana-rpc.publicnode.com",
  ticker: "SOL",
  decimals: 9,
  explorerUrl: "https://solscan.io/tx/",
};

const SolanaDevnet = {
  id: "solana-devnet",
  family: "solana",
  name: "Solana Devnet",
  rpcUrl: "https://api.devnet.solana.com",
  ticker: "SOL",
  decimals: 9,
  explorerUrl: "https://solscan.io/tx/",
  explorerQuery: "?cluster=devnet",
};

export const CHAINS_CONFIG = {
  "0x1": Ethereum,
  "0xaa36a7": Sepolia,
  "0x89": Polygon,
  "0xa86a": Avalanche,
  solana: Solana,
  "solana-devnet": SolanaDevnet,
};
