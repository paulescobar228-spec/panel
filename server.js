const express = require('express');
const session = require('express-session');
const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
require('dotenv').config();

const fetchPromise = import('node-fetch'); // Импорт fetch через динамический импорт
// Удалите import('node-fetch') и vk-io

// MongoDB Connection
mongoose.connect(process.env.mongoID, { useNewUrlParser: true, useUnifiedTopology: true });

// Define MongoDB Schema
const userSchema = new mongoose.Schema({
    discordId: String,
    nickname: String,
    moderatorLevel: Number,
    appointmentDate: Date,
    server: String,
    forumAccount: String,
    discordTag: String,
    vkLink: String,
    verified: { type: Boolean, default: false },
    verifiedGM: { type: Boolean, default: false },
    verifiedLog: { type: Boolean, default: false },
});

const logSchema = new mongoose.Schema({
  guildID: String,
  userID: String,
  moderID: String,
  warn_type: String,
  description: String,
  dateNow: Date
});

const inactiveRequestSchema = new mongoose.Schema({
    userId: String,
    nickname: String,
    startDate: Date,
    server: String,
    endDate: Date,
    reason: String,
    status: { type: String, default: 'pending' },
    rejectionReason: String,
    requestNumber: String
});

const moderstatSchema = new mongoose.Schema({
    guildID: { type: String },
    userID: { type: String },
    telegramID: { type: String },
    vkID: { type: Number, default: 0 },
    sendedMessages: { type: Number, default: 0 },
    interface_addroles: { type: Number, default: 0 },
    interface_removeroles: { type: Number, default: 0 },
    acceptRoles: { type: Number, default: 0 },
    declineRoles: { type: Number, default: 0 },
    removedRoles: { type: Number, default: 0 },
    sendedForms: { type: Number, default: 0 },
    acceptedForms: { type: Number, default: 0 },
    Mute: { type: Number, default: 0 },
    PM: { type: Number, default: 0 },
    Ban: { type: Number, default: 0 },
    Kick: { type: Number, default: 0 },
    Reports: { type: Number, default: 0 },
    Repa: { type: Number, default: 0 },
    moderActions: { type: Number, default: 0 },
    username: { type: String },
    serverNickname: { type: String },
    Since: { type: String, default: Date.now() },
});

const muserSchema = new mongoose.Schema({
    guildID: { type: String },
    userID: { type: String },
    telegramID: { type: String, default: '0' },
    telegramUsername: { type: String },
    vkID: { type: Number, default: 0 },
    vkUsername: { type: String },
    username: { type: String },
    moderLvl: { type: Number, default: 1 },
    serverNickname: { type: String },
    newsChannelID: { type: String },
    post: { type: String, default: 'Должность не указана' },
    vklvl: { type: Number, default: 0 },
    pred: { type: Number, default: 0 },
    vig: { type: Number, default: 0 },
    bonus: { type: Number, default: 0 },
    vk: { type: String, default: 'ВК не указан' },
    fa: { type: String, default: 'Форумный аккаунт не указан' },
    daysToLvlup: { type: Number, default: 0 },
    dateToLvlup: { type: Date, default: Date.now },
    rdata: { type: Date },
    isInactive: { type: Boolean, default: false },
});

const configurationSchema = new mongoose.Schema({
    guildID: { type: String },
    guildName: { type: String },
    JB: { type: String, default: 'https://forum.rodina-nexus.com/' },
    inviteLink: { type: String },
    channels: {
        chat: { type: String },
        cmd: { type: String },
        punish: { type: String },
        take: { type: String },
        message: { type: String },
        voice: { type: String },
        leave: { type: String },
        logroles: { type: String },
        request: { type: String },
        requestNotify: { type: String },
        moderstatschannel: { type: String },
        antiSlivChannel: { type: String },
        antiSpamChannel: { type: String },
        notifyPM: { type: String },
        Ukaz: { type: String },
        accepting: { type: String },
        acceptingChat: { type: String },
        reportTasks: { type: String }
    },
    privates: {
        privatesCategory: { type: String },
        privatesChannel: { type: String },
    },
    report: {
        reportCategory: { type: String },
        reportGladmCategory: { type: String },
        reportArchive: { type: String },
        reportLog: { type: String },
        reportGladmLog: { type: String },
    },
    fam: {
        familyVoiceCategory: { type: String },
        familyTextCategory: { type: String },
    },
    roles: {
        moderReg: { type: String },
        techBot: { type: String },
        shopAdm: { type: String },
        reportServer: { type: String },
        reportGladm: { type: String },
        reportDiscord: { type: String },
        moderTop: { type: String },
        banRole: { type: String },
        muteRole: { type: String },
        tg_devaccessReg: { type: String },
        newsRole: { type: String },
        tickets: { type: [String] },
        rolesGladm: { type: [String] },
        manageBot: { type: [String] },
        mutes: { type: [String] },
        bans: { type: [String] },
        kicks: { type: [String] },
        unmutes: { type: [String] },
        unbans: { type: [String] },
        getlogs: { type: [String] },
        economy: { type: [String] },
        management: { type: [String] },
        famcreate: { type: [String] },
        snews: { type: [String] },
        mroles: { type: [String] },
        bform: { type: [String] },
        antiSliv: { type: [String] },
        vips: { type: [String] },
        lvlrole: { type: [String] },
    },
    switches: {
        toGladmCategory: { type: Boolean, default: false },
        toGladmTicketLog: { type: Boolean, default: false },
        antiSlivActive: { type: Boolean, default: false },
        xpSystemActive: { type: Boolean, default: false },
        useRoleMute: { type: Boolean, default: false },
        useRoleBan: { type: Boolean, default: false },
        useModerTop: { type: Boolean, default: false },
        roleUserManageActive: { type: Boolean, default: false },
        jbActive: { type: Boolean, default: false },
    }
});

const moderconfigSchema = new mongoose.Schema({
  guildID: { type: String },
  lvl: { type: Number },
  days: { type: Number },
  roleID: { type: String },
  roleName: { type: String },
  post: { type: String },
  countingActive: { type: Boolean, default: true },
  weeklyNorm: { type: Number, default: 15 },
  weeklyBonusReward: { type: Number, default: 15 },
  weeklyCoinsReward: { type: Number, default: 10 },
  excessBonusPerActions: { type: Number, default: 10 },
  excessBonusReward: { type: Number, default: 10 },
  excessCoinsPerActions: { type: Number, default: 10 },
  excessCoinsReward: { type: Number, default: 5 },
  counting: {
      countingActive: { type: Boolean, default: true },
      weeklyNorm: { type: Number, default: 15 },
      weeklyBonusReward: { type: Number, default: 15 },
      weeklyCoinsReward: { type: Number, default: 10 },
      excessBonusPerActions: { type: Number, default: 10 },
      excessBonusReward: { type: Number, default: 10 },
      excessCoinsPerActions: { type: Number, default: 10 },
      excessCoinsReward: { type: Number, default: 5 },
  }
});

const MConfiguration = mongoose.model('moderconfig', moderconfigSchema);
const Configuration = mongoose.model('configuration', configurationSchema);
const Muser = mongoose.model('muser', muserSchema);
const Moderstat = mongoose.model('moderation', moderstatSchema);
const User = mongoose.model('User', userSchema);
const Log = mongoose.model('serverlog', logSchema);
const InactiveRequest = mongoose.model('InactiveRequest', inactiveRequestSchema);

const { VK } = require('vk-io');

// Инициализация VK API
const vk = new VK({
  token: 'vk1.a.CmL6mV9vnWxj_0HpJ5PSBr5UHzXkuQyOCJ9nXGUuAH_cse-6QvzQj3zvsnbTcobAK3a18lSGRROeGILHpr7qYPGdf5-qGfN5H6kLqA_EAaJoGvKUf61SYg-uuhz8Zq74NAe2bx6fE20q5WL7aJsTnli3FJA50rUQBBdh5-Xa70pGWcxbq7L2VuWxIFcQRztoezX7CX7zXRbID-RE94-QQw' // Замените на токен вашего бота
});
// Функция для генерации уникального четырехзначного номера
const generateRequestNumber = async () => {
  let number;
  let existingRequest;

  do {
    number = Math.floor(1000 + Math.random() * 9000); // Генерация числа от 1000 до 9999
    existingRequest = await InactiveRequest.findOne({ requestNumber: number });
  } while (existingRequest);

  return number;
};

// Функция для обработки команды /accept
const handleAcceptCommand = async (id) => {
  const request = await InactiveRequest.findOne({ requestNumber: id });
  if (!request) {
    return `❌ Заявка с номером ${id} не найдена.`;
  }

  request.status = 'accepted';
  await request.save();

  return `✅ Заявка #${id} успешно одобрена.\n📛 Никнейм: ${request.nickname}`;
};

// Функция для обработки команды /reject
const handleRejectCommand = async (id, reason) => {
  const request = await InactiveRequest.findOne({ requestNumber: id });
  if (!request) {
    return `❌ Заявка с номером ${id} не найдена.`;
  }

  request.status = 'rejected';
  request.rejectReason = reason;
  await request.save();

  return `❌ Заявка #${id} отклонена.\n📛 Никнейм: ${request.nickname}\n❓ Причина: ${reason}`;
};

// Обработка входящих сообщений
vk.updates.on('message_new', async (context) => {
  if (!context.isChat) return;

  const [command, id, ...reasonParts] = context.text.split(' ');
  const reason = reasonParts.join(' ');

  try {
    let responseMessage;

    if (command === '/accept') {
      if (!id || isNaN(id)) {
        responseMessage = '❌ Укажите корректный ID заявки для команды /accept.';
      } else {
        responseMessage = await handleAcceptCommand(Number(id));
      }
    } else if (command === '/reject') {
      if (!id || isNaN(id)) {
        responseMessage = '❌ Укажите корректный ID заявки для команды /reject.';
      } else if (!reason) {
        responseMessage = '❌ Укажите причину отклонения заявки для команды /reject.';
      } else {
        responseMessage = await handleRejectCommand(Number(id), reason);
      }
    }

    if (responseMessage) {
      await vk.api.messages.send({
        peer_id: context.peerId,
        message: responseMessage,
        random_id: Date.now()
      });
    }
  } catch (err) {
    console.error('Ошибка при обработке команды:', err);
    await vk.api.messages.send({
      peer_id: context.peerId,
      message: '❌ Произошла ошибка при обработке команды. Попробуйте позже.',
      random_id: Date.now()
    });
  }
});

// Запуск бота
vk.updates.start().catch(console.error);

// Passport.js setup
passport.use(new DiscordStrategy({
    clientID: '1305905822202597377',
    clientSecret: 'x3uT2SACrCse6JJ5_dThxNttg-YK5kJJ',
    callbackURL: 'https://panel.keeper-nexus.com/auth/discord/callback',
    scope: ['identify'],
    // Добавьте логирование запросов
    passReqToCallback: true
  },
  async (req, accessToken, refreshToken, profile, done) => {
	console.log('OAuth Response Headers:', req.headers);
    try {
      let user = await User.findOne({ discordId: profile.id });
      if (!user) {
        user = new User({
          discordId: profile.id,
          nickname: profile.username
        });
        await user.save();
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    return done(null, user);
  } catch (err) {
    return done(err);
  }
});

// Express.js setup
const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.use(session({
  secret: 'YOUR_SECRET_KEY',
  resave: false,
  saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());

fetchPromise.then(module => {
  const fetch = module.default;

  async function fetchDiscordUser(discordId) {
    try {
      const response = await fetch(`https://discord.com/api/users/${discordId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bot ${process.env.DISCORD_BOT_TOKEN}`
        }
      });
      if (response.ok) {
        const user = await response.json();
        return user;
      }
      return null;
    } catch (error) {
      console.error('Error fetching Discord user:', error);
      return null;
    }
  }

  async function fetchUserGuilds(accessToken) {
    try {
      const response = await fetch('https://discord.com/api/users/@me/guilds', {
        method: 'GET',
        headers: {
          Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch guilds');
      return await response.json();
    } catch (error) {
      console.error('Error fetching guilds:', error);
      return [];
    }
  }

  async function fetchDiscordGuildData(accessToken, guildID) {
    const guildData = { roles: {}, channels: {} };
  
    try {
      // Получаем список ролей
      const rolesResponse = await fetch(`https://discord.com/api/guilds/${guildID}/roles`, {
        method: 'GET',
        headers: {
          Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
        },
      });
  
      const channelsResponse = await fetch(`https://discord.com/api/guilds/${guildID}/channels`, {
        method: 'GET',
        headers: {
          Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
        },
      });
  
      if (rolesResponse.ok && channelsResponse.ok) {
        const roles = await rolesResponse.json();
        const channels = await channelsResponse.json();
  
        // Формируем объект ролей
        roles.forEach(role => {
          guildData.roles[role.id] = {
            name: role.name,
            color: role.color === 0 ? '#000000' : `#${role.color.toString(16).padStart(6, '0')}`,
          };
        });
  
        // Формируем объект каналов с информацией о типе
        channels.forEach(channel => {
          let channelType = 'text';
          
          // Определяем тип канала
          if (channel.type === 4) {
            channelType = 'category';
          } else if (channel.type === 2) {
            channelType = 'voice';
          } else if (channel.type === 0) {
            channelType = 'text';
          } else if (channel.type === 5) {
            channelType = 'announcement';
          } else if (channel.type === 13) {
            channelType = 'stage';
          } else if (channel.type === 15) {
            channelType = 'forum';
          }
  
          guildData.channels[channel.id] = {
            name: channel.name,
            type: channelType
          };
        });
      }
    } catch (error) {
      console.error('Ошибка получения данных Discord:', error);
    }
  
    return guildData;
  }

// Маппинг серверов и их chatID
const serverChatMap = {
  'Южный Округ': 2000000139,
  'Западный Округ': 2000000138,
  'Восточный Округ': 2000000140,
  'Приморский Округ': 2000000137,
  'Федеральный Округ': 2000000136,
  'Северный Округ': 2000000242,
  'Rodina Mobile Moscow': 2000000269,
  'Arizona Chandler': 2000000243,
  'Arizona Chandler Illegals': 2000000244
};

const serverChatNotMap = {
  'Южный Округ': 2000000129,
  'Западный Округ': 2000000006,
  'Восточный Округ': 2000000005,
  'Приморский Округ': 2000000024,
  'Федеральный Округ': 2000000084,
  'Северный Округ': 2000000236,
  'Rodina Mobile Moscow': 2000000269,
  'Arizona Chandler': 2000000056,
  'Arizona Chandler Illegals': 2000000150
};

const serverGuildIDMap = {
  'Южный Округ': "465086262383083520",
  'Западный Округ': "1022882852926410783",
  'Восточный Округ': "577511138032484360",
  'Приморский Округ': "1187682210208305272",
  'Федеральный Округ': "1228317360927019038",
  'Северный Округ': "477547500232769536",
  'Rodina Mobile Moscow': "1364579513597427822",
  'Arizona Chandler': "555334013255155712",
  'Arizona Chandler Illegals': "943113099198754846",
  'Arizona Yuma': "528635749206196232",
  'Arizona Bumble Bee': "1169978276551327844",
  'Arizona Drake': "1301996691519705180"
};

// Routes
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

app.get('/register', (req, res) => {
  res.sendFile(__dirname + '/views/register.html')
});

app.get('/auth/discord', passport.authenticate('discord'));

app.get('/auth/discord/callback', 
  passport.authenticate('discord', { failureRedirect: '/' }),
  async (req, res) => {
    try {
      const user = await User.findOne({ discordId: req.user.discordId });
      if (user) {
        res.redirect('/main');
      } else {
        res.redirect('/register');
      }
    } catch (err) {
      console.error(err);
      res.redirect('/');
    }
  }
);

// Просмотр профиля по nickname
app.get('/profile/:nickname', isLoggedIn, async (req, res) => {
  try {
    const nickname = req.params.nickname;
    const user = await User.findOne({ nickname });
    const muser = await Muser.findOne({ userID: user.discordId });

    if (user) {
      const discordUser = await fetchDiscordUser(user.discordId);
      const avatarUrl = discordUser
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
        : '';

      const notification = req.session.notification;
      req.session.notification = null; // Очистка уведомления

      res.render('mpanel.ejs', {
        muser,
        notification,
        user,
        avatarUrl,
        currentPath: '/profile', // Добавляем текущий путь
      });
    } else {
      res.status(404).send('Профиль не найден');
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Ошибка сервера');
  }
});

// Текущий профиль пользователя
app.get('/profile', isLoggedIn, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const muser = await Muser.findOne({ userID: user.discordId })
    if (user) {
      const discordUser = await fetchDiscordUser(user.discordId);
      const avatarUrl = discordUser 
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` 
        : '';
      res.render('mpanel.ejs', { 
        muser: muser, 
        notification: req.session.notification, 
        user: user, 
        avatarUrl: avatarUrl,
        currentPath: '/profile' // Добавляем текущий путь
      });
    } else {
      res.redirect('/');
    }
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

app.get('/moderstats', isLoggedIn, async (req, res) => {
  try {
    // Get user info for permission check
    const user = await User.findById(req.user.id);
    const currentModerator = await Muser.findOne({ userID: user.discordId });
    
    // Check if user has permission to view this page
    if (!currentModerator) {
      return res.redirect('/');
    }
    
    // Get moderation configuration
    const moderConfig = await MConfiguration.findOne({ guildID: currentModerator.guildID });
    
    // Получаем всех модераторов
    const musers = await Muser.find({ guildID: currentModerator.guildID }).sort({ moderLvl: -1 });
    
    // Массив для хранения данных модераторов со статистикой
    const moderatorsData = [];
    
    // Для каждого модератора получаем его статистику и аватарку
    for (const muser of musers) {
      // Получаем статистику модератора
      const moderstat = await Moderstat.findOne({ guildID: currentModerator.guildID, userID: muser.userID }) || {
        sendedMessages: 0,
        interface_addroles: 0,
        interface_removeroles: 0,
        acceptRoles: 0,
        declineRoles: 0,
        sendedForms: 0,
        Mute: 0,
        PM: 0,
        Ban: 0,
        Kick: 0,
        Reports: 0,
        moderActions: 0
      };
      
      // Получаем аватарку из Discord
      let avatarUrlAll = '';
      try {
        const discordUser = await fetchDiscordUser(muser.userID);
        avatarUrlAll = discordUser
          ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
          : '';
      } catch (error) {
        console.error(`Не удалось получить аватарку для ${muser.serverNickname}:`, error);
      }
      
      // Общее количество действий
      const totalActions = moderstat.moderActions || 
        (moderstat.sendedMessages || 0) +
        (moderstat.interface_addroles || 0) +
        (moderstat.interface_removeroles || 0) +
        (moderstat.acceptRoles || 0) +
        (moderstat.declineRoles || 0) +
        (moderstat.sendedForms || 0) +
        (moderstat.Mute || 0) +
        (moderstat.PM || 0) +
        (moderstat.Ban || 0) +
        (moderstat.Kick || 0) +
        (moderstat.Reports || 0);
      
      // Добавляем данные модератора в массив
      moderatorsData.push({
        muser,
        moderstat,
        avatarUrlAll,
        totalActions
      });
    }

    const discordUser2 = await fetchDiscordUser(user.discordId);
    const avatarUrl = discordUser2 
      ? `https://cdn.discordapp.com/avatars/${discordUser2.id}/${discordUser2.avatar}.png` 
      : '';
    
    // Fetch recent weekly stats history
    const recentWeeklyStats = await MConfiguration.find()
      .sort({ date: -1 })
      .limit(5);
    
    // Рендерим страницу с данными
    res.render('moderstats.ejs', {
      moderatorsData,
      avatarUrl,
	  moderConfig: moderConfig.counting || {
        weeklyNorm: 15,
        weeklyBonusReward: 15,
        weeklyCoinsReward: 10,
        excessBonusPerActions: 10,
        excessBonusReward: 10,
        excessCoinsPerActions: 10,
        excessCoinsReward: 5
      },
      recentWeeklyStats,
      currentModerator,
      canReset: currentModerator.moderLvl >= 1111,
      canUpdateConfig: currentModerator.moderLvl >= 1111,
      currentPath: '/moderstats',
      activeLink: 'moderstats'
    });
    
  } catch (err) {
    console.error('Ошибка при получении статистики модераторов:', err);
    res.status(500).send('Ошибка сервера');
  }
});

// Get moderator configuration
app.get('/api/moderconfig', isLoggedIn, async (req, res) => {
    const user = await User.findById(req.user.id);
    const currentModerator = await Muser.findOne({ userID: user.discordId });
  try {
      // Find server configuration for the main guild
      const config = await MConfiguration.findOne({ guildID: currentModerator.guildID });
      
      if (!config) {
          return res.status(404).json({ error: 'Configuration not found' });
      }
      
      // Return only the counting configuration
      res.json({
          weeklyNorm: config.counting.weeklyNorm,
          weeklyBonusReward: config.counting.weeklyBonusReward,
          weeklyCoinsReward: config.counting.weeklyCoinsReward,
          excessBonusPerActions: config.counting.excessBonusPerActions,
          excessBonusReward: config.counting.excessBonusReward,
          excessCoinsPerActions: config.counting.excessCoinsPerActions,
          excessCoinsReward: config.counting.excessCoinsReward
      });
  } catch (err) {
      console.error('Error fetching moderator configuration:', err);
      res.status(500).json({ error: 'Server error' });
  }
});

// Submit weekly stats
app.post('/api/weekly-stats/submit', isLoggedIn, async (req, res) => {
  const server = req.user.server;
  const vkChatID = serverChatNotMap[server];
  try {
      const { results } = req.body;
      
      if (!results || !Array.isArray(results)) {
          return res.status(400).json({ error: 'Invalid results data' });
      }
      
      // Get user info for logging purposes
      const user = await User.findById(req.user.id);
      if (!user) {
          return res.status(404).json({ error: 'User not found' });
      }
      
      // Get moderator data for the current user
      const currentModerator = await Muser.findOne({ userID: user.discordId });
      if (!currentModerator) {
          return res.status(403).json({ error: 'You are not a moderator' });
      }
      
      // Find VK chat ID for notifications from config
      const config = await MConfiguration.findOne();
      
      // Process results and build the VK message
      const messageLines = [
          `📊 Итоги недельной активности модераторов:`,
          `🧮 Подсчет выполнил: ${currentModerator.post} ${currentModerator.serverNickname}\n`
      ];
      
      // Group by met/not met norm
      const metNorm = results.filter(r => r.metNorm);
      const notMetNorm = results.filter(r => !r.metNorm);
      
      // Add moderators who met the norm
      if (metNorm.length > 0) {
          messageLines.push(`✅ Выполнили норму (${metNorm.length}):`);
          
          metNorm.forEach(mod => {
              messageLines.push(
                  `➡️ ${mod.moderatorName} - ${mod.totalActions} действий | Награда: ${mod.bonusReward} бонусов, ${mod.coinsReward} монет`
              );
          });
          messageLines.push('');
      }
      
      // Add moderators who didn't meet the norm
      if (notMetNorm.length > 0) {
          messageLines.push(`❌ Не выполнили норму (${notMetNorm.length}):`);
          
          notMetNorm.forEach(mod => {
              messageLines.push(
                  `➡️ ${mod.moderatorName} - ${mod.totalActions} действий`
              );
          });
          messageLines.push('');
      }
      
      // Add summary
      messageLines.push(`📈 Общий итог: ${results.length} активных модераторов, ${metNorm.length} выполнили норму`);
      
      // Send message to VK
      try {
          const message = messageLines.join('\n');
          
          await vk.api.messages.send({
              peer_id: vkChatID,
              message: message,
              random_id: Date.now()
          });
          
          console.log('Weekly stats message sent to VK');
          
          // Update reward balances in database for each moderator who met the norm
          for (const mod of metNorm) {
              // Find the moderator by nickname
              const moderator = await Muser.findOne({ serverNickname: mod.moderatorName });
              
              if (moderator) {
                  // Update bonus and coins balance
                  moderator.bonusBalance = (moderator.bonusBalance || 0) + mod.bonusReward;
                  moderator.coinsBalance = (moderator.coinsBalance || 0) + mod.coinsReward;
                  
                  await moderator.save();
                  console.log(`Updated balance for ${mod.moderatorName}: +${mod.bonusReward} bonus, +${mod.coinsReward} coins`);
              }
          }
          
          res.json({ success: true, message: 'Weekly stats submitted and rewards distributed' });
      } catch (vkError) {
          console.error('Error sending message to VK:', vkError);
          res.status(500).json({ error: 'Failed to send message to VK' });
      }
  } catch (err) {
      console.error('Error submitting weekly stats:', err);
      res.status(500).json({ error: 'Server error' });
  }
});

// Reset moderator stats
app.post('/api/moderator-stats/reset', isLoggedIn, async (req, res) => {
  const server = req.user.server;
  const vkChatID = serverChatNotMap[server];
  try {
      // Get user info for logging purposes
      const user = await User.findById(req.user.id);
      if (!user) {
          return res.status(404).json({ error: 'User not found' });
      }
      
      // Get moderator data for the current user
      const currentModerator = await Muser.findOne({ userID: user.discordId });
      if (!currentModerator) {
          return res.status(403).json({ error: 'You are not a moderator' });
      }
      
      // Find and reset all moderator stats
      const result = await Moderstat.updateMany(
          {}, // all documents
          {
              $set: {
                  sendedMessages: 0,
                  interface_addroles: 0,
                  interface_removeroles: 0,
                  acceptRoles: 0,
                  declineRoles: 0,
                  sendedForms: 0,
                  Mute: 0,
                  PM: 0,
                  Ban: 0,
                  Kick: 0,
                  Reports: 0
              }
          }
      );
      
      // Find VK chat ID for notifications from config
      const config = await MConfiguration.findOne();
      
      // Send notification to VK
      try {
          await vk.api.messages.send({
              peer_id: vkChatID,
              message: `🔄 ${currentModerator.post} ${currentModerator.serverNickname} обнулил статистику модераторов после подсчета.`,
              random_id: Date.now()
          });
      } catch (vkError) {
          console.error('Error sending reset notification to VK:', vkError);
          // Continue despite VK message error
      }
      
      console.log(`Stats reset by ${currentModerator.serverNickname}, ${result.modifiedCount} records updated`);
      res.json({ success: true, message: 'Moderator stats reset successfully' });
  } catch (err) {
      console.error('Error resetting moderator stats:', err);
      res.status(500).json({ error: 'Server error' });
  }
});

// Update moderator config
app.post('/api/moderconfig/update', isLoggedIn, async (req, res) => {
  const server = req.user.server;
  const vkChatID = serverChatNotMap[server];
  try {
      const {
          weeklyNorm,
          weeklyBonusReward,
          weeklyCoinsReward,
          excessBonusPerActions,
          excessBonusReward,
          excessCoinsPerActions,
          excessCoinsReward
      } = req.body;
      
      // Get user info for permission check
      const user = await User.findById(req.user.id);
      if (!user) {
          return res.status(404).json({ error: 'User not found' });
      }
      
      // Get moderator data for the current user
      const currentModerator = await Muser.findOne({ userID: user.discordId });
      if (!currentModerator || currentModerator.moderLvl < 4) {
          return res.status(403).json({ error: 'Insufficient permissions to update config' });
      }
      
      // Find and update configuration
      const config = await MConfiguration.findOne();
      if (!config) {
          return res.status(404).json({ error: 'Configuration not found' });
      }
      
      // Update counting configuration
      config.counting.weeklyNorm = weeklyNorm || config.counting.weeklyNorm;
      config.counting.weeklyBonusReward = weeklyBonusReward || config.counting.weeklyBonusReward;
      config.counting.weeklyCoinsReward = weeklyCoinsReward || config.counting.weeklyCoinsReward;
      config.counting.excessBonusPerActions = excessBonusPerActions || config.counting.excessBonusPerActions;
      config.counting.excessBonusReward = excessBonusReward || config.counting.excessBonusReward;
      config.counting.excessCoinsPerActions = excessCoinsPerActions || config.counting.excessCoinsPerActions;
      config.counting.excessCoinsReward = excessCoinsReward || config.counting.excessCoinsReward;
      
      await config.save();
      
      // Send notification to VK about config change
      try {
          
          await vk.api.messages.send({
              peer_id: vkChatID,
              message: `⚙️ ${currentModerator.post} ${currentModerator.serverNickname} обновил настройки подсчета недельной активности.`,
              random_id: Date.now()
          });
      } catch (vkError) {
          console.error('Error sending config update notification to VK:', vkError);
          // Continue despite VK message error
      }
      
      res.json({ success: true, message: 'Configuration updated successfully' });
  } catch (err) {
      console.error('Error updating configuration:', err);
      res.status(500).json({ error: 'Server error' });
  }
});

app.get('/settings', isLoggedIn, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const discordUser = await fetchDiscordUser(user.discordId);
      const avatarUrl = discordUser 
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` 
        : '';
    res.render('settings', { user, avatarUrl: avatarUrl });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

app.post('/update-settings', isLoggedIn, async (req, res) => {
  try {
    const { nickname, vkLink } = req.body;
    const user = await User.findById(req.user.id);

    if (user) {
      user.nickname = nickname;
      user.vkLink = vkLink;
      await user.save();
    }

    res.redirect('/settings');
  } catch (err) {
    console.error(err);
    res.redirect('/settings');
  }
});

app.get('/verified-profiles', isLoggedIn, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user && user.verified) {
      const profiles = await User.find({ server: user.server, verified: true });

            // Получение дополнительной информации о каждом пользователе через Discord API
            const profilesWithAvatars = await Promise.all(profiles.map(async profile => {
              const discordUser = await fetchDiscordUser(profile.discordId);
              return {
                ...profile._doc,
                avatarUrl: discordUser ? `https://cdn.discordapp.com/avatars/${profile.discordId}/${discordUser.avatar}.png` : profile.avatarUrl
              };
            }));
            const discordUser = await fetchDiscordUser(user.discordId);
            const avatarUrl = discordUser 
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` 
        : '';
            res.render('verified_profiles', { profiles: profilesWithAvatars, currentUser: user, avatarUrl: avatarUrl });
    } else {
      res.status(403).send('У вас нет доступа к этой странице.');
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Произошла ошибка при загрузке профилей.');
  }
});

app.get('/change-main-data/:userId', isLoggedIn, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.userId);
    res.render('edit_main_data', { targetUser });
  } catch (err) {
    console.error(err);
    res.redirect('/verified-profiles');
  }
});

app.post('/change-main-data/:userId', isLoggedIn, async (req, res) => {
  try {
    const { nickname, vkLink, verifiedLog, verifiedGM } = req.body;
    const targetUser = await User.findById(req.params.userId);
    const currentUser = await User.findById(req.user.id);

    // Проверка доступа на изменение прав
    if (verifiedLog && !currentUser.verifiedGM) {
      return res.status(403).send('У вас нет доступа к изменению прав доступа к логам.');
    }
    if (verifiedGM && !currentUser.verifiedGM) {
      return res.status(403).send('У вас нет доступа к изменению доступа к панели главной модерации.');
    }

    // Обновление данных
    targetUser.nickname = nickname;
    targetUser.vkLink = vkLink;
    targetUser.verifiedLog = verifiedLog;
    targetUser.verifiedGM = verifiedGM;
    await targetUser.save();

    res.redirect('/verified-profiles');
  } catch (err) {
    console.error(err);
    res.redirect('/verified-profiles');
  }
});

app.get('/pred/:userId', isLoggedIn, async (req, res) => {
  try {
    const muser = await Muser.findOne({ userID: req.params.userId });
    if (!muser) {
      req.session.notification = {
        type: 'error',
        message: 'Пользователь не найден.',
      };
      return res.redirect('/profile');
    }
    res.render('vig_form', { muser });
  } catch (err) {
    console.error(err);
    res.redirect('/profile');
  }
});


app.post('/pred/:userId', isLoggedIn, async (req, res) => {
  try {
    const { amount, reason } = req.body;
    const targetUser = await User.findOne({ discordId: req.params.userId });

    if (!targetUser) {
      req.session.notification = {
        type: 'error',
        message: 'Пользователь не найден в базе данных профилей.',
      };
      return res.redirect('/profile');
    }

    const muser = await Muser.findOne({ userID: targetUser.discordId });
    if (!muser) {
      req.session.notification = {
        type: 'error',
        message: 'Пользователь не найден в базе данных профилей [code 2].',
      };
      return res.redirect('/profile');
    }

    const currentUser = req.user;
    const muser2 = await Muser.findOne({ userID: currentUser.discordId });
    if (currentUser.server !== targetUser.server) {
      req.session.notification = {
        type: 'error',
        message: 'Модератор не с вашего сервера',
      };
      return res.redirect('/profile');
    }

    if (targetUser = currentUser) {
      req.session.notification = {
        type: 'error',
        message: 'Вы не можете изменять свои данные.',
      };
      return res.redirect('/profile');
    }

    if (!currentUser.verifiedGM) {
      req.session.notification = {
        type: 'error',
        message: 'У Вас нет прав.',
      };
      return res.redirect('/profile');
    }

    const server = req.user.server;
    const chatID = serverChatNotMap[server];

    const previousReputation = muser.vig;
    muser.pred += parseInt(amount, 10);
    await muser.save();

    if (muser.pred >= 2) {
      muser.vig += 1;
      muser.pred -= 2;
      try {
        await vk.api.messages.send({
          peer_id: chatID,
          message: `✅ ${muser2.post} ${muser2.serverNickname} выдал строгий выговор для @id${muser.vkID} (${muser.serverNickname}). Причина: 2/2 устных [auto]`,
          random_id: Date.now(),
        });
      } catch (vkError) {
        console.error('Ошибка при отправке сообщения в ВК:', vkError);
      }
    }

    const log = new Log({
      guildID: muser.server,
      userID: muser.discordId,
      moderID: currentUser.discordId,
      warn_type: 'Строгие выговоры',
      description: `${muser2.post} ${muser2.serverNickname} изменил количество устных выговоров у ${muser.post} ${muser.serverNickname} на ${amount}/2. Причина: ${reason}`,
      dateNow: new Date(),
    });
    await log.save();

    // Отправка сообщения в ВК
    try {
      await vk.api.messages.send({
        peer_id: chatID,
        message: `✅ ${muser2.post} ${muser2.serverNickname} изменил количество устных выговоров у @id${muser.vkID} (${muser.serverNickname}) на ${amount}/2. Причина: ${reason} ( Было: ${previousReputation}/2 )`,
        random_id: Date.now(),
      });
    } catch (vkError) {
      console.error('Ошибка при отправке сообщения в ВК:', vkError);
    }

    req.session.notification = {
      type: 'success',
      message: 'Количество выговоров успешно изменено!',
    };
    res.redirect('/profile');
  } catch (err) {
    console.error(err);
    req.session.notification = {
      type: 'error',
      message: 'Произошла ошибка на сервере',
    };
    res.redirect('/profile');
  }
});

app.get('/vig/:userId', isLoggedIn, async (req, res) => {
  try {
    const muser = await Muser.findOne({ userID: req.params.userId });
    if (!muser) {
      req.session.notification = {
        type: 'error',
        message: 'Пользователь не найден.',
      };
      return res.redirect('/profile');
    }
    res.render('vig_form', { muser });
  } catch (err) {
    console.error(err);
    res.redirect('/profile');
  }
});


app.post('/vig/:userId', isLoggedIn, async (req, res) => {
  try {
    const { amount, reason } = req.body;
    const targetUser = await User.findOne({ discordId: req.params.userId });

    if (!targetUser) {
      req.session.notification = {
        type: 'error',
        message: 'Пользователь не найден в базе данных профилей.',
      };
      return res.redirect('/profile');
    }

    const muser = await Muser.findOne({ userID: targetUser.discordId });
    if (!muser) {
      req.session.notification = {
        type: 'error',
        message: 'Пользователь не найден в базе данных профилей [code 2].',
      };
      return res.redirect('/profile');
    }

    const currentUser = req.user;
    const muser2 = await Muser.findOne({ userID: currentUser.discordId });
    const server = req.user.server;
    const chatID = serverChatNotMap[server];
    if (currentUser.server !== targetUser.server) {
      req.session.notification = {
        type: 'error',
        message: 'Модератор не с вашего сервера',
      };
      return res.redirect('/profile');
    }

    if (targetUser = currentUser) {
        req.session.notification = {
          type: 'error',
          message: 'Вы не можете изменять свои данные.',
        };
        return res.redirect('/profile');
      }

    if (!currentUser.verifiedGM) {
      req.session.notification = {
        type: 'error',
        message: 'У Вас нет прав.',
      };
      return res.redirect('/profile');
    }

    const previousReputation = muser.vig;
    muser.vig += parseInt(amount, 10);
    await muser.save();

    const log = new Log({
      guildID: muser.server,
      userID: muser.discordId,
      moderID: currentUser.discordId,
      warn_type: 'Строгие выговоры',
      description: `${muser2.post} ${muser2.serverNickname} изменил количество строгих выговоров у ${muser.post} ${muser.serverNickname} на ${amount}/3. Причина: ${reason}`,
      dateNow: new Date(),
    });
    await log.save();

    // Отправка сообщения в ВК
    try {
      await vk.api.messages.send({
        peer_id: chatID,
        message: `✅ ${muser2.post} ${muser2.serverNickname} изменил количество строгих выговоров у @id${muser.vkID} (${muser.serverNickname}) на ${amount}/3. Причина: ${reason} ( Было: ${previousReputation}/3 )`,
        random_id: Date.now(),
      });
    } catch (vkError) {
      console.error('Ошибка при отправке сообщения в ВК:', vkError);
    }

    req.session.notification = {
      type: 'success',
      message: 'Количество выговоров успешно изменено!',
    };
    res.redirect('/profile');
  } catch (err) {
    console.error(err);
    req.session.notification = {
      type: 'error',
      message: 'Произошла ошибка на сервере',
    };
    res.redirect('/profile');
  }
});

app.get('/reputation/:userId', isLoggedIn, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.userId);
    res.render('reputation_form', { targetUser });
  } catch (err) {
    console.error(err);
    res.redirect('/verified-profiles');
  }
});

app.post('/reputation/:userId', isLoggedIn, async (req, res) => {
  try {
    const { amount, reason } = req.body;
    const targetUser = await User.findOne({ discordId: req.params.userId });
    const currentUser = req.user;
    const muser2 = await Muser.findOne({ userID: currentUser.discordId });

    if (!targetUser) {
      req.session.notification = {
        type: 'error',
        message: 'Пользователь не найден в базе данных профилей.',
      };
      return res.redirect('/profile');
    }

    if (targetUser = currentUser) {
      req.session.notification = {
        type: 'error',
        message: 'Вы не можете изменять свои данные.',
      };
      return res.redirect('/profile');
    }

    const muser = await Muser.findOne({ userID: targetUser.discordId });
    if (!muser) {
      req.session.notification = {
        type: 'error',
        message: 'Пользователь не найден в базе данных профилей [code 2].',
      };
      return res.redirect('/profile');
    }

    if (currentUser.server !== targetUser.server) {
      req.session.notification = {
        type: 'error',
        message: 'Модератор не с вашего сервера',
      };
      return res.redirect('/profile');
    }

    if (!currentUser.verifiedGM) {
      req.session.notification = {
        type: 'error',
        message: 'У Вас нет прав.',
      };
      return res.redirect('/profile');
    }

    const server = req.user.server;
    const chatID = serverChatNotMap[server];

    const previousReputation = muser.bonus;
    muser.bonus += parseInt(amount, 10);
    await muser.save();

    const log = new Log({
      guildID: muser.server,
      userID: muser.discordId,
      moderID: currentUser.discordId,
      warn_type: 'Бонусная репутация',
      description: `${muser2.post} ${muser2.serverNickname} изменил количество репутации у ${muser.post} ${muser.serverNickname} на ${amount}. Причина: ${reason}`,
      dateNow: new Date(),
    });
    await log.save();

    // Отправка сообщения в ВК
    try {
      await vk.api.messages.send({
        peer_id: chatID,
        message: `✅ ${muser2.post} ${muser2.serverNickname} изменил репутацию @id${muser.vkID} (${muser.serverNickname}) на ${amount}. Причина: ${reason} ( Было: ${previousReputation} )`,
        random_id: Date.now(),
      });
    } catch (vkError) {
      console.error('Ошибка при отправке сообщения в ВК:', vkError);
    }

    req.session.notification = {
      type: 'success',
      message: 'Репутация успешно изменена!',
    };
    res.redirect('/profile');
  } catch (err) {
    console.error(err);
    req.session.notification = {
      type: 'error',
      message: 'Произошла ошибка на сервере',
    };
    res.redirect('/profile');
  }
});

app.post('/disable-account/:userId', isLoggedIn, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.userId);
    targetUser.verified = false;
    if (targetUser.verifiedGM || targetUser.verifiedLog)
    {
      targetUser.verifiedGM = false
      targetUser.verifiedLog = false
    }
    await targetUser.save();
    res.redirect('/verified-profiles');
  } catch (err) {
    console.error(err);
    res.redirect('/verified-profiles');
  }
});

// Маршрут для получения данных пользователя по ID (для модального окна)
app.get('/get-user/:id', isLoggedIn, async (req, res) => {
  try {
      const user = await User.findById(req.params.id);
      if (user) {
          res.json(user);
      } else {
          res.status(404).send('Пользователь не найден');
      }
  } catch (err) {
      console.error(err);
      res.status(500).send('Ошибка сервера');
  }
});

// Маршрут для обновления основных данных пользователя
app.post('/update-main-data/:id', isLoggedIn, async (req, res) => {
  try {
      const { nickname, server, forumAccount, discordTag, vkLink, verifiedLog, verifiedGM } = req.body;
      const user = await User.findById(req.params.id);

      if (user) {
          user.nickname = nickname;
          user.server = server;
          user.forumAccount = forumAccount;
          user.discordTag = discordTag;
          user.vkLink = vkLink;
          user.verifiedLog = verifiedLog;
          user.verifiedGM = verifiedGM;
          await user.save();

          res.status(200).send('Данные обновлены');
      } else {
          res.status(404).send('Пользователь не найден');
      }
  } catch (err) {
      console.error(err);
      res.status(500).send('Ошибка сервера');
  }
});


app.get('/main', isLoggedIn, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user && user.verified) {
      const users = await User.find(); // Получение всех пользователей
      const discordUser = await fetchDiscordUser(user.discordId);
      const avatarUrl = discordUser 
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` 
        : '';
      res.render('main', { users: users, currentUser: user, avatarUrl: avatarUrl }); // Передача currentUser
    } else {
      res.sendFile(__dirname + '/views/profile.html');
    }
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});


app.get('/gmpanel', isLoggedIn, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user && user.verifiedGM) {
      const unverifiedUsers = await User.find({ verified: false });
      const discordUser = await fetchDiscordUser(user.discordId);
      const avatarUrl = discordUser 
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` 
        : '';
      res.render('gmpanel.ejs', { unverifiedUsers: unverifiedUsers, avatarUrl: avatarUrl });
    } else {
      res.sendFile(__dirname + '/views/gmprofile.html');
    }
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

app.get('/inactive-acc', isLoggedIn, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user && user.verifiedGM) {
      const unverifiedUsers = await User.find({ verified: false });
      const discordUser = await fetchDiscordUser(user.discordId);
      const avatarUrl = discordUser 
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` 
        : '';
      res.render('inactive_acc.ejs', { unverifiedUsers: unverifiedUsers, avatarUrl: avatarUrl });
    } else {
      res.sendFile(__dirname + '/views/gmprofile.html');
    }
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

app.get('/verified-moderators', isLoggedIn, async (req, res) => {
  try {
    const verifiedModerators = await User.find({ verified: true });
    const user = await User.findById(req.user.id);
    const discordUser = await fetchDiscordUser(user.discordId);
      const avatarUrl = discordUser 
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` 
        : '';
    res.render('verified_moderators', { verifiedModerators: verifiedModerators, avatarUrl: avatarUrl });
  } catch (err) {
    console.error(err);
    res.status(500).send("Произошла ошибка при загрузке списка верифицированных модераторов");
  }
});

app.post('/verify-account/:userId', async (req, res) => {
  const userId = req.params.userId;
  const { nickname, moderatorLevel, appointmentDate, server, forumAccount, discordTag, vkLink } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).send('User not found');
    }
    user.nickname = nickname;
    user.moderatorLevel = moderatorLevel;
    user.appointmentDate = appointmentDate;
    user.server = server;
    user.forumAccount = forumAccount;
    user.discordTag = discordTag;
    user.vkLink = vkLink;
    user.verified = true;
    await user.save();
    res.redirect('/profile');
  } catch (err) {
    console.error(err);
    res.status(500).send('An error occurred during verification');
  }
});

app.post('/verify-account-gm/:userId', async (req, res) => {
  const userId = req.params.userId;
  const { nickname, moderatorLevel, appointmentDate, server, forumAccount, discordTag, vkLink } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).send('User not found');
    }
    user.nickname = nickname;
    user.moderatorLevel = moderatorLevel;
    user.appointmentDate = appointmentDate;
    user.server = server;
    user.forumAccount = forumAccount;
    user.discordTag = discordTag;
    user.vkLink = vkLink;
    user.verifiedGM = true;
    await user.save();
    res.redirect('/gmpanel');
  } catch (err) {
    console.error(err);
    res.status(500).send('An error occurred during verification');
  }
});

function extractVkId(vkLink) {
  const match = vkLink.match(/vk\.com\/(?:id(\d+)|(\w+))/);
  return match ? (match[1] || match[2]) : null;
}

app.get('/inactive-form', isLoggedIn, async (req, res) => {
  const user = await User.findById(req.user.id);
  const discordUser = await fetchDiscordUser(user.discordId);
      const avatarUrl = discordUser 
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` 
        : '';
  res.render('inactive_form.ejs', { avatarUrl: avatarUrl });
});

app.post('/submit-inactive', isLoggedIn, async (req, res) => {
  try {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const { startDate, endDate, reason } = req.body;
    const start_date = new Date(startDate);
    const end_date = new Date(endDate);

    if (isNaN(start_date) || isNaN(end_date)) {
      throw new Error('Invalid date format');
    }

    // Генерация уникального номера заявки
    const requestNumber = await generateRequestNumber();

    // Получение ID чата для сервера пользователя
    const server = req.user.server;
    const chatID = serverChatMap[server];
    const guildID = serverGuildIDMap[server];

    if (!chatID) {
      throw new Error(`Chat ID для сервера "${server}" не найден`);
    }
    console.log(chatID)

    // Создание новой заявки на неактив
    const newRequest = new InactiveRequest({
      userId: req.user.discordId,
      startDate: start_date,
      endDate: end_date,
      reason: reason,
      server: server, // Сервер из данных пользователя
      nickname: req.user.nickname,
      requestNumber: requestNumber // Присвоение номера заявки
    });

    await newRequest.save();

    const muser = await Muser.findOne({ guildID: guildID, userID: req.user.discordId });

    muser.isInactive = true;

    await muser.save();

    // Отправка сообщения в ВК
    const vkMessage = `
      🔔 Новая заявка на неактив!
      📛 Никнейм: ${req.user.nickname}
      🆔 Номер заявки: ${requestNumber}
      📅 Даты: ${start_date.toLocaleDateString()} - ${end_date.toLocaleDateString()}
      ❓ Причина: ${reason}

      ✅ Для одобрения используйте команду /accept ${requestNumber}
      ❌ Для отказа /reject ${requestNumber} причина
    `;
    
    await vk.api.messages.send({
      peer_id: chatID, // Используем соответствующий chatID
      message: vkMessage,
      random_id: Date.now()
    });

    // Сохранение уведомления в сессии
    req.session.notification = {
      type: 'success',
      message: 'Ваша заявка на неактив успешно отправлена.'
    };

    // Перенаправление на страницу с заявками
    res.redirect('/inactive-form');
  } catch (err) {
    console.error('Ошибка при отправке неактивной заявки:', err.message);

    // Сохранение уведомления в сессии
    req.session.notification = {
      type: 'error',
      message: 'Произошла ошибка при отправке вашей неактивной заявки.'
    };

    // Перенаправление на страницу с заявками
    res.redirect('/inactive-form');
  }
});


// Обработчик для отображения неактивных заявок
app.get('/inactive-requests', isLoggedIn, async (req, res) => {
  try {
    const inactiveRequests = await InactiveRequest.find({ server: req.user.server }).sort({ dateNow: -1 });
    const user = await User.findById(req.user.id);
    const discordUser = await fetchDiscordUser(user.discordId);
    const avatarUrl = discordUser 
      ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` 
      : '';
    res.render('inactive_requests', {
      inactiveRequests: inactiveRequests,
      notification: req.session.notification, avatarUrl: avatarUrl // Передаем уведомления
    });
    delete req.session.notification; // Удаляем уведомление после отображения
  } catch (err) {
    console.error(err);
    res.status(500).send('Произошла ошибка при загрузке неактивных заявок.');
  }
});

// Обработчик для одобрения заявки
app.get('/approve-request/:id', isLoggedIn, async (req, res) => {
  try {
    const requestId = req.params.id;
    const request = await InactiveRequest.findById(requestId);
    if (request) {
      request.status = 'approved';
      await request.save();
      req.session.notification = { type: 'success', message: 'Неактив одобрен.' };
    }
    res.redirect('/inactive-requests');
  } catch (err) {
    console.error(err);
    req.session.notification = { type: 'error', message: 'Произошла ошибка при одобрении заявки.' };
    res.redirect('/inactive-requests');
  }
});

// Обработчик для отклонения заявки
app.post('/reject-request', isLoggedIn, async (req, res) => {
  try {
    const { requestId, rejectionReason } = req.body;
    const request = await InactiveRequest.findById(requestId);
    if (request) {
      request.status = 'rejected';
      request.rejectionReason = rejectionReason;
      await request.save();
      req.session.notification = { type: 'success', message: 'Неактив отклонен.' };
    }
    res.redirect('/inactive-requests');
  } catch (err) {
    console.error(err);
    req.session.notification = { type: 'error', message: 'Произошла ошибка при отклонении заявки.' };
    res.redirect('/inactive-requests');
  }
});

function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/');
}

// Start the server
app.listen(3003, () => {
  console.log('Server is running on port 3003');
});
}
)