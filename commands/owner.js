const settings = require('../settings');

function onlyDigits(s = '') {
    return String(s).replace(/\D/g, '');
}

async function ownerCommand(sock, from, msg) {
    const numberDigits = onlyDigits(settings.ownerNumber);
    const waId = `${numberDigits}@s.whatsapp.net`;

    const vcard =
        'BEGIN:VCARD\n' +
        'VERSION:3.0\n' +
        `FN:${settings.ownerName}\n` +
        `ORG:${settings.botName};\n` +
        `TEL;type=CELL;type=VOICE;waid=${numberDigits}:+${numberDigits}\n` +
        'END:VCARD';

    await sock.sendMessage(from, {
        contacts: {
            displayName: settings.ownerName,
            contacts: [{ vcard, displayName: settings.ownerName }]
        }
    }, { quoted: msg });

    const ownerText = `👤 *BOT OWNER:* ${settings.ownerName}\n` +
                    `📱 *NUMBER:* +${numberDigits}\n` +
                    `🔗 *OFFICIAL WHATSAPP CHANNEL:*\n` +
                    `> *https://whatsapp.com/channel/0029VbDg0PKISTkFbLhqfl0C*`;
    await sock.sendMessage(from, { text: ownerText }, { quoted: msg });
}

module.exports = ownerCommand;
