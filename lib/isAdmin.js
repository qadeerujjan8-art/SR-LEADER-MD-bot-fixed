// Strips the device suffix (":12") and server part (@s.whatsapp.net / @lid / @g.us)
// so we're left with just the raw user id/number to compare.
function normalizeId(jid) {
    if (!jid) return '';
    return jid.toString().split(':')[0].split('@')[0];
}

// WhatsApp group participants can be identified either by their phone-number JID
// (xxxx@s.whatsapp.net) or by their privacy LID (xxxx@lid), and which one Baileys
// hands us for the *sender* of a message doesn't always match which one shows up
// in the *group metadata* participant list. A plain `p.id === senderId` check
// then silently fails for real admins. This checks every id we can gather from
// both sides instead of assuming one canonical format.
async function isAdmin(sock, chatId, senderId, msg) {
    if (!chatId.endsWith('@g.us')) return true;
    try {
        const groupMetadata = await sock.groupMetadata(chatId);
        const participants = groupMetadata.participants || [];

        const candidateIds = new Set();
        if (senderId) candidateIds.add(normalizeId(senderId));

        // Baileys exposes alternate identifiers (lid <-> phone number) on the
        // message key when a group uses the newer LID addressing.
        const alt = msg?.key?.participantAlt || msg?.key?.participantPn || msg?.key?.participantLid;
        if (alt) candidateIds.add(normalizeId(alt));

        const participant = participants.find(p => {
            const ids = [p.id, p.jid, p.lid, p.phoneNumber]
                .filter(Boolean)
                .map(normalizeId);
            return ids.some(id => candidateIds.has(id));
        });

        return !!participant && (participant.admin === 'admin' || participant.admin === 'superadmin');
    } catch (e) {
        return false;
    }
}

module.exports = isAdmin;
