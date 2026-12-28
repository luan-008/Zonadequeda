const express = require('express');
const cors = require('cors');
const mercadopago = require('mercadopago');

const app = express();
app.use(cors());
app.use(express.json());

// 🔴 COLOQUE SEU ACCESS TOKEN ABAIXO NO LUGAR CERTO!
mercadopago.configure({
  access_token: "APP_USR-1522454624394013-122816-2b262758b71c9ad0399c015813c34a41-3972722172"
});

let pagamentos = [];

app.post('/gerar-pix', async (req, res) => {
  try {
    const { idJogador, valor } = req.body;

    const pagamento = await mercadopago.payment.create({
      transaction_amount: valor,
      payment_method_id: "pix",
      payer: { email: "jogador@teste.com" }
    });

    const pixCode = pagamento.body.point_of_interaction.transaction_data.qr_code;
    
    pagamentos.push({
      idPagamento: pagamento.body.id,
      idJogador: idJogador,
      status: pagamento.body.status
    });

    res.json({ pixQrCode: pixCode, idPagamento: pagamento.body.id });
  } catch (erro) {
    console.log(erro);
    res.status(500).json({ erro: "Erro ao gerar PIX" });
  }
});

app.post('/webhook', async (req, res) => {
  try {
    const { type, data } = req.body;
    if (type === "payment") {
      const info = await mercadopago.payment.get(data.id);
      if (info.body.status === "approved") {
        console.log("✅ PAGAMENTO APROVADO! Jogador:", info.body.external_reference);
      }
    }
    res.sendStatus(200);
  } catch (erro) {
    console.log(erro);
    res.sendStatus(500);
  }
});

const porta = process.env.PORT || 3000;
app.listen(porta, () => console.log("🖥️ Servidor rodando na porta " + porta));
