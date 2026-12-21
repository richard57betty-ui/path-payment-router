const express = require('express');
const cors = require('cors');
const StellarSdk = require('@stellar/stellar-sdk');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const horizon = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');

function parseAsset(code, issuer) {
  if (!code || code.toUpperCase() === 'XLM' || !issuer) return StellarSdk.Asset.native();
  return new StellarSdk.Asset(code, issuer);
}

app.get('/api/quote', async (req, res) => {
  const { amount = '10', destCode = 'SRT', destIssuer, slippagePct = '1' } = req.query;
  if (!destIssuer) return res.status(400).json({ error: 'destIssuer query parameter required' });

  try {
    const destAsset = parseAsset(destCode, destIssuer);
    const paths = await horizon.strictSendPaths(StellarSdk.Asset.native(), String(amount), [destAsset]).call();
    const slip = Math.max(0, parseFloat(slippagePct) || 0) / 100;

    const sorted = paths.records
      .map(p => {
        const destAmt = parseFloat(p.destination_amount);
        return {
          ...p,
          impliedRate: destAmt / parseFloat(amount),
          destMin: (destAmt * (1 - slip)).toFixed(7)
        };
      })
      .sort((a, b) => parseFloat(b.destination_amount) - parseFloat(a.destination_amount));

    res.json({ count: sorted.length, best: sorted[0] || null, records: sorted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/quote-receive', async (req, res) => {
  const { destAmount = '10', destCode = 'SRT', destIssuer } = req.query;
  if (!destIssuer) return res.status(400).json({ error: 'destIssuer query parameter required' });

  try {
    const destAsset = parseAsset(destCode, destIssuer);
    const paths = await horizon.strictReceivePaths([StellarSdk.Asset.native()], destAsset, String(destAmount)).call();
    const sorted = paths.records.sort((a, b) => parseFloat(a.source_amount) - parseFloat(b.source_amount));
    res.json({ count: sorted.length, best: sorted[0] || null, records: sorted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/swap', async (req, res) => {
  const { sourcePublicKey, sendAmount, destCode, destIssuer, destMin, path: hopPath = [] } = req.body || {};
  if (!sourcePublicKey || !sendAmount || !destCode || !destIssuer || !destMin) {
    return res.status(400).json({ error: 'sourcePublicKey, sendAmount, destCode, destIssuer, destMin are required' });
  }

  try {
    const acc = await horizon.loadAccount(sourcePublicKey);
    const destAsset = parseAsset(destCode, destIssuer);
    const intermediateAssets = hopPath.map(h => parseAsset(h.asset_code, h.asset_issuer));

    const tx = new StellarSdk.TransactionBuilder(acc, {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase: StellarSdk.Networks.TESTNET
    })
      .addOperation(StellarSdk.Operation.pathPaymentStrictSend({
        sendAsset: StellarSdk.Asset.native(),
        sendAmount: String(sendAmount),
        destination: sourcePublicKey,
        destAsset,
        destMin: String(destMin),
        path: intermediateAssets
      }))
      .setTimeout(180)
      .build();

    res.json({ xdr: tx.toXDR(), networkPassphrase: StellarSdk.Networks.TESTNET });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3105, () => console.log('Path Payment Router running on http://localhost:3105'));
