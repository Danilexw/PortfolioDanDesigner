const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Configura a pasta 'public' para servir CSS, JS e Imagens
app.use(express.static(path.join(__dirname, 'public')));

// Rota principal que entrega o seu portfólio
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Inicia o servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando: http://localhost:${PORT}`);
});

// Exporta o app para que a Vercel consiga executá-lo
module.exports = app;