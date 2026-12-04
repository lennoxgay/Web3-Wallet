import { Button, Card } from "antd";
import { ExclamationCircleOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ethers } from "ethers";

function CreateAccount({ unlockWallet }) {
  const [newSeedPhrase, setNewSeedPhrase] = useState(null);
  const navigate = useNavigate();

  function generateWallet() {
    const mnemonic = ethers.Wallet.createRandom().mnemonic.phrase;
    setNewSeedPhrase(mnemonic);
  }

  function openWallet() {
    unlockWallet(ethers.Wallet.fromPhrase(newSeedPhrase).address, newSeedPhrase);
  }

  return (
    <div className="content">
      <div className="mnemonic">
        <ExclamationCircleOutlined style={{ fontSize: "20px" }} />
        <div>
          Save this seed phrase offline before you open the wallet. This browser
          also keeps it so you can send, until you log out.
        </div>
      </div>
      <Button
        className="frontPageButton"
        type="primary"
        onClick={generateWallet}
      >
        Generate Seed Phrase
      </Button>
      <Card className="seedPhraseContainer">
        {newSeedPhrase && (
          <pre style={{ whiteSpace: "pre-wrap" }}>{newSeedPhrase}</pre>
        )}
      </Card>
      <Button
        className="frontPageButton"
        type="default"
        disabled={!newSeedPhrase}
        onClick={openWallet}
      >
        Open Your New Wallet
      </Button>
      <p className="frontPageBottom" onClick={() => navigate("/")}>
        Back Home
      </p>
    </div>
  );
}

export default CreateAccount;
