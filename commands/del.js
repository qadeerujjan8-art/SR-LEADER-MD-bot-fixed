async function delCommand(sock, from, msg, isAdmin) {
    if (!isAdmin) return await sock.sendMessage(from, { text: "❌ Only admin can use this command." }, { quoted: msg });
    if (!from.endsWith('@g.us')) return await sock.sendMessage(from, { text: "❌ This command can only be used in groups." }, { quoted: msg });

    const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
    const quotedId = contextInfo?.stanzaId;
    const quotedParticipant = contextInfo?.participant;
    const botId = sock.user?.id?.split(':')[0]?.split('@')[0];

    if (!quotedId || !quotedParticipant) {
        return await sock.sendMessage(from, { text: "❌ Please reply to the message you want to delete with *.del*" }, { quoted: msg });
    }

    try {
        // Delete the replied-to message
        await sock.sendMessage(from, {
            delete: {
                remoteJid: from,
                fromMe: quotedParticipant.split('@')[0] === botId,
                id: quotedId,
                participant: quotedParticipant
            }
        });

        // Delete the ".del" command message itself
        await sock.sendMessage(from, {
            delete: {
                remoteJid: from,
                fromMe: msg.key.fromMe,
                id: msg.key.id,
                participant: msg.key.participant || from
            }
        });
    } catch (e) {
        await sock.sendMessage(from, { text: "❌ Failed to delete message. Make sure I am an admin." }, { quoted: msg });
    }
}

module.exports = delCommand;
