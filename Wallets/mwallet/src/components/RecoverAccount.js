import { BulbOutlined } from "@ant-design/icons";
import { Button, Input } from "antd";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ethers } from "ethers";

const { TextArea } = Input;
const VALID_LENGTHS = [12, 15, 18, 21, 24];

function wordCount(phrase) {
  return phrase.trim().split(/\s+/).filter(Boolean).length;
}

function RecoverAccount({ unlockWallet }) {
  const navigate = useNavigate();
  const [typedSeed, setTypedSeed] = useState("");
  const [nonValid, setNonValid] = useState(false);

  function seedAdjust(e) {
    setNonValid(false);
    setTypedSeed(e.target.value);
  }

  function recoverWallet() {
    const phrase = typedSeed.trim().replace(/\s+/g, " ");
    try {
      unlockWallet(ethers.Wallet.fromPhrase(phrase).address, phrase);
    } catch {
      setNonValid(true);
    }
  }

  return (
    <div className="content">
      <div className="mnemonic">
        <BulbOutlined style={{ fontSize: "20px" }} />
        <div>
          Type your seed phrase below to recover your wallet. It should be 12,
          15, 18, 21, or 24 words separated with spaces. It stays in this
          browser so you can send, until you log out.
        </div>
      </div>
      <TextArea
        value={typedSeed}
        onChange={seedAdjust}
        rows={4}
        className="seedPhraseContainer"
        placeholder="Type your seed phrase here..."
      />
      <Button
        disabled={!VALID_LENGTHS.includes(wordCount(typedSeed))}
        className="frontPageButton"
        type="primary"
        onClick={recoverWallet}
      >
        Recover Wallet
      </Button>
      {nonValid && <p style={{ color: "red" }}>Invalid Seed Phrase</p>}
      <p className="frontPageBottom" onClick={() => navigate("/")}>
        Back Home
      </p>
    </div>
  );
}

export default RecoverAccount;
