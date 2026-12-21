const express = require('express');
const cors = require('cors');
const StellarSdk = require('@stellar/stellar-sdk');

const app = express();
app.use(cors());
app.use(express.static('public'));

const horizon = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');

app.get('/api/quote', async (req, res) => {
  const { amount = '10', destCode = 'SRT', destIssuer } = req.query;
  if (!destIssuer) {
    return res.status(400).json({ error: 'destIssuer query parameter required' });
  }
  try {
    const destAsset = new StellarSdk.Asset(destCode, destIssuer);
    const paths = await horizon.strictSendPaths(StellarSdk.Asset.native(), String(amount), [destAsset]).call();
    // TODO(1): Sort returned paths by highest destination_amount and compute slippage estimate
    res.json({ count: paths.records.length, records: paths.records });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/swap', (req, res) => {
  // TODO(2): Build and return an unsigned pathPaymentStrictSend transaction XDR for wallet signing
  res.status(501).json({ error: 'Swap XDR builder not implemented yet' });
});

app.listen(3105, () => console.log('Path Payment Router running on http://localhost:3105'));
