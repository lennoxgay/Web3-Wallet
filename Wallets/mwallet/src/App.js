import "./App.css";
import { useEffect, useState } from "react";
import logo from "./bear.svg";
import { Select, Spin } from "antd";
import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./components/Home";
import CreateAccount from "./components/CreateAccount";
import RecoverAccount from "./components/RecoverAccount";
import WalletView from "./components/WalletView";
import { CHAINS_CONFIG } from "./chains";
import { readSession, saveAddress, saveChain, savePhrase } from "./storage";

function App() {
  const [wallet, setWalletState] = useState(null);
  const [seedPhrase, setSeedPhrase] = useState(null);
  const [selectedChain, setSelectedChain] = useState("0x1");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    readSession().then(({ address, chain, phrase }) => {
      if (cancelled) return;
      if (address) setWalletState(address);
      if (phrase) setSeedPhrase(phrase);
      if (chain && CHAINS_CONFIG[chain]) setSelectedChain(chain);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function setWallet(address) {
    setWalletState(address);
    saveAddress(address);
    if (!address) {
      setSeedPhrase(null);
      savePhrase(null);
    }
  }

  function unlockWallet(address, phrase) {
    setWalletState(address);
    setSeedPhrase(phrase);
    saveAddress(address);
    savePhrase(phrase);
  }

  function selectChain(chain) {
    setSelectedChain(chain);
    saveChain(chain);
  }

  if (!ready) {
    return (
      <div className="App">
        <Spin style={{ marginTop: 80 }} />
      </div>
    );
  }

  return (
    <div className="App">
      <header>
        <img src={logo} className="headerLogo" alt="logo" />
        <Select
          onChange={selectChain}
          value={selectedChain}
          options={Object.values(CHAINS_CONFIG).map((chain) => ({
            label: chain.name,
            value: chain.hex,
          }))}
          className="dropdown"
        />
      </header>
      <Routes>
        <Route
          path="/"
          element={wallet ? <Navigate to="/yourwallet" replace /> : <Home />}
        />
        <Route
          path="/create"
          element={
            wallet ? (
              <Navigate to="/yourwallet" replace />
            ) : (
              <CreateAccount unlockWallet={unlockWallet} />
            )
          }
        />
        <Route
          path="/recover"
          element={
            wallet ? (
              <Navigate to="/yourwallet" replace />
            ) : (
              <RecoverAccount unlockWallet={unlockWallet} />
            )
          }
        />
        <Route
          path="/yourwallet"
          element={
            wallet ? (
              <WalletView
                wallet={wallet}
                setWallet={setWallet}
                seedPhrase={seedPhrase}
                selectedChain={selectedChain}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
