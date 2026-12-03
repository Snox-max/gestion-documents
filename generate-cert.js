const selfsigned = require('selfsigned');
const fs = require('fs');

async function generateCertificate() {

    const attrs = [
        {
            name: 'commonName',
            value: 'localhost'
        }
    ];

    const pems = await selfsigned.generate(attrs, {
        days: 365,
        keySize: 2048
    });

    if (!fs.existsSync('cert')) {
        fs.mkdirSync('cert');
    }

    fs.writeFileSync(
        'cert/private.key',
        pems.private
    );

    fs.writeFileSync(
        'cert/certificate.crt',
        pems.cert
    );

    console.log("✅ Certificat généré");
}

generateCertificate();