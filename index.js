require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

// CONFIGURACIÓN: Reemplaza esto con el ID real del canal de texto "trampa"
const TARGET_CHANNEL_ID = '661983222649061386'; 

client.once('ready', () => {
    console.log(`[ONLINE] Bot conectado exitosamente como ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
    // Ignorar si el mensaje es de un bot o si no es en el canal objetivo
    if (message.author.bot || message.channel.id !== TARGET_CHANNEL_ID) return;

    const guild = message.guild;
    const member = message.member;

    console.log(`[ALERTA] Actividad detectada por ${message.author.tag} en el canal trampa.`);

    // 1. Intentar borrar el mensaje que activó la trampa inmediatamente
    try {
        if (message.deletable) await message.delete();
    } catch (err) {
        console.error('No se pudo borrar el mensaje original:', err.message);
    }

    // 2. Verificar permisos del bot en el servidor
    if (!guild.members.me.permissions.has('BanMembers')) {
        console.error('[ERROR] El bot no tiene el permiso "Ban Members" en Discord.');
        return;
    }

    // 3. Verificar si el usuario es baneable (evita intentar banear al Dueño o admins superiores)
    if (!member || !member.bannable) {
        console.log(`[OMITIDO] No puedo banear a ${message.author.tag} debido a la jerarquía de roles.`);
        return;
    }

    // 4. Ejecutar el baneo fulminante y borrar la última hora de actividad
    try {
        await guild.members.ban(member.id, {
            deleteMessageSeconds: 3600, // 3600 segundos = Exactamente 1 hora de historial borrado
            reason: 'Escribió en el canal restringido (Ban automático).'
        });
        console.log(`[BANEADO] ${message.author.tag} ha sido expulsado. Mensajes de la última hora purgados.`);
    } catch (error) {
        console.error(`[ERROR] Falló el baneo de ${message.author.tag}:`, error);
    }
});

// Pequeño servidor web falso para que Render no tumbe el bot por inactividad
const http = require('http');
http.createServer((req, res) => {
    res.write("Bot Activo");
    res.end();
}).listen(process.env.PORT || 3000);

client.login(process.env.DISCORD_TOKEN);
