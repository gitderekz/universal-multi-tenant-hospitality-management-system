export type Language = 'en' | 'sw' | 'fr' | 'es' | 'pt' | 'ru' | 'zh';

export const LANGUAGES: { code: Language; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'sw', label: 'Kiswahili', flag: '🇹🇿' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'pt', label: 'Português', flag: '🇧🇷' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
];

type TranslationMap = Record<string, Record<Language, string>>;

export const translations: TranslationMap = {
  // NAV
  'nav.home': { en: 'Home', sw: 'Nyumbani', fr: 'Accueil', es: 'Inicio', pt: 'Início', ru: 'Главная', zh: '首页' },
  'nav.about': { en: 'About', sw: 'Kuhusu', fr: 'À propos', es: 'Acerca de', pt: 'Sobre', ru: 'О нас', zh: '关于' },
  'nav.services': { en: 'Services', sw: 'Huduma', fr: 'Services', es: 'Servicios', pt: 'Serviços', ru: 'Услуги', zh: '服务' },
  'nav.menu': { en: 'Menu', sw: 'Menyu', fr: 'Menu', es: 'Menú', pt: 'Cardápio', ru: 'Меню', zh: '菜单' },
  'nav.rooms': { en: 'Rooms', sw: 'Vyumba', fr: 'Chambres', es: 'Habitaciones', pt: 'Quartos', ru: 'Номера', zh: '客房' },
  'nav.gallery': { en: 'Gallery', sw: 'Picha', fr: 'Galerie', es: 'Galería', pt: 'Galeria', ru: 'Галерея', zh: '图库' },
  'nav.contact': { en: 'Contact', sw: 'Mawasiliano', fr: 'Contact', es: 'Contacto', pt: 'Contato', ru: 'Контакты', zh: '联系' },
  'nav.login': { en: 'Login', sw: 'Ingia', fr: 'Connexion', es: 'Iniciar sesión', pt: 'Entrar', ru: 'Войти', zh: '登录' },
  'nav.register': { en: 'Register', sw: 'Jiandikishe', fr: "S'inscrire", es: 'Registrarse', pt: 'Registrar', ru: 'Регистрация', zh: '注册' },
  'nav.logout': { en: 'Logout', sw: 'Toka', fr: 'Déconnexion', es: 'Cerrar sesión', pt: 'Sair', ru: 'Выйти', zh: '退出' },
  // HERO
  'hero.tagline': { en: 'Where Luxury Meets Excellence', sw: 'Mahali Fahari Inakutana na Ubora', fr: 'Là où le Luxe Rencontre l\'Excellence', es: 'Donde el Lujo se Une a la Excelencia', pt: 'Onde o Luxo Encontra a Excelência', ru: 'Где Роскошь Встречает Превосходство', zh: '奢华与卓越的交汇之处' },
  'hero.subtitle': { en: 'Experience world-class hospitality, dining, and recreation in an atmosphere of refined elegance.', sw: 'Pata uzoefu wa ukalamu wa kimataifa, chakula, na burudani katika mazingira ya starehe.', fr: 'Vivez une hospitalité, une gastronomie et des loisirs de classe mondiale dans une atmosphère d\'élégance raffinée.', es: 'Experimenta hospitalidad, gastronomía y recreación de clase mundial en una atmósfera de elegancia refinada.', pt: 'Experimente hospitalidade, gastronomia e recreação de classe mundial em uma atmosfera de elegância refinada.', ru: 'Испытайте гостеприимство, кухню и развлечения мирового класса в атмосфере изысканной элегантности.', zh: '在精致优雅的氛围中体验世界级的款待、美食和休闲。' },
  'hero.book_now': { en: 'Book Now', sw: 'Weka Nafasi', fr: 'Réserver Maintenant', es: 'Reservar Ahora', pt: 'Reservar Agora', ru: 'Забронировать', zh: '立即预订' },
  'hero.explore': { en: 'Explore Services', sw: 'Chunguza Huduma', fr: 'Explorer les Services', es: 'Explorar Servicios', pt: 'Explorar Serviços', ru: 'Изучить Услуги', zh: '探索服务' },
  // SERVICES
  'services.title': { en: 'Our Services', sw: 'Huduma Zetu', fr: 'Nos Services', es: 'Nuestros Servicios', pt: 'Nossos Serviços', ru: 'Наши Услуги', zh: '我们的服务' },
  'services.bar': { en: 'Bar & Lounge', sw: 'Baa na Mapumziko', fr: 'Bar & Salon', es: 'Bar y Salón', pt: 'Bar e Lounge', ru: 'Бар и Лаунж', zh: '酒吧与休息室' },
  'services.restaurant': { en: 'Fine Dining', sw: 'Mkahawa Bora', fr: 'Restaurant Gastronomique', es: 'Restaurante Gourmet', pt: 'Restaurante Gourmet', ru: 'Ресторан', zh: '精致餐厅' },
  'services.rooms': { en: 'Luxury Rooms', sw: 'Vyumba vya Kifahari', fr: 'Chambres de Luxe', es: 'Habitaciones de Lujo', pt: 'Quartos de Luxo', ru: 'Номера Люкс', zh: '豪华客房' },
  'services.recreation': { en: 'Recreation', sw: 'Burudani', fr: 'Loisirs', es: 'Recreación', pt: 'Recreação', ru: 'Развлечения', zh: '娱乐' },
  'services.conference': { en: 'Conference Halls', sw: 'Ukumbi wa Mikutano', fr: 'Salles de Conférence', es: 'Salas de Conferencias', pt: 'Salas de Conferência', ru: 'Конференц-Залы', zh: '会议厅' },
  'services.supermarket': { en: 'Supermarket', sw: 'Duka Kuu', fr: 'Supermarché', es: 'Supermercado', pt: 'Supermercado', ru: 'Супермаркет', zh: '超市' },
  'services.laundry': { en: 'Laundry', sw: 'Dobi', fr: 'Blanchisserie', es: 'Lavandería', pt: 'Lavanderia', ru: 'Прачечная', zh: '洗衣' },
  'services.stadium': { en: 'Stadium', sw: 'Uwanja', fr: 'Stade', es: 'Estadio', pt: 'Estádio', ru: 'Стадион', zh: '体育场' },
  'services.tours': { en: 'Outing Tours', sw: 'Safari za Nje', fr: 'Excursions', es: 'Excursiones', pt: 'Excursões', ru: 'Экскурсии', zh: '外出旅游' },
  // ROOMS
  'rooms.title': { en: 'Our Rooms', sw: 'Vyumba Vyetu', fr: 'Nos Chambres', es: 'Nuestras Habitaciones', pt: 'Nossos Quartos', ru: 'Наши Номера', zh: '我们的客房' },
  'rooms.book': { en: 'Book This Room', sw: 'Hifadhi Chumba Hiki', fr: 'Réserver Cette Chambre', es: 'Reservar Esta Habitación', pt: 'Reservar Este Quarto', ru: 'Забронировать', zh: '预订此房间' },
  'rooms.per_night': { en: 'per night', sw: 'kwa usiku', fr: 'par nuit', es: 'por noche', pt: 'por noite', ru: 'за ночь', zh: '每晚' },
  // MENU
  'menu.title': { en: 'Our Menu', sw: 'Menyu Yetu', fr: 'Notre Menu', es: 'Nuestro Menú', pt: 'Nosso Cardápio', ru: 'Наше Меню', zh: '我们的菜单' },
  'menu.food': { en: 'Food', sw: 'Chakula', fr: 'Nourriture', es: 'Comida', pt: 'Comida', ru: 'Еда', zh: '食物' },
  'menu.drinks': { en: 'Drinks', sw: 'Vinywaji', fr: 'Boissons', es: 'Bebidas', pt: 'Bebidas', ru: 'Напитки', zh: '饮料' },
  // CONTACT
  'contact.title': { en: 'Get In Touch', sw: 'Wasiliana Nasi', fr: 'Nous Contacter', es: 'Contáctanos', pt: 'Entre em Contato', ru: 'Связаться с Нами', zh: '联系我们' },
  'contact.name': { en: 'Full Name', sw: 'Jina Kamili', fr: 'Nom Complet', es: 'Nombre Completo', pt: 'Nome Completo', ru: 'Полное Имя', zh: '全名' },
  'contact.email': { en: 'Email Address', sw: 'Barua Pepe', fr: 'Adresse Email', es: 'Correo Electrónico', pt: 'Endereço de Email', ru: 'Электронная Почта', zh: '电子邮件' },
  'contact.message': { en: 'Message', sw: 'Ujumbe', fr: 'Message', es: 'Mensaje', pt: 'Mensagem', ru: 'Сообщение', zh: '消息' },
  'contact.send': { en: 'Send Message', sw: 'Tuma Ujumbe', fr: 'Envoyer', es: 'Enviar Mensaje', pt: 'Enviar Mensagem', ru: 'Отправить', zh: '发送消息' },
  // DASHBOARD
  'dash.overview': { en: 'Overview', sw: 'Muhtasari', fr: 'Vue d\'ensemble', es: 'Resumen', pt: 'Visão Geral', ru: 'Обзор', zh: '概览' },
  'dash.reception': { en: 'Reception', sw: 'Mapokezi', fr: 'Réception', es: 'Recepción', pt: 'Recepção', ru: 'Рецепция', zh: '前台' },
  'dash.cashier': { en: 'Cashier', sw: 'Kasisi', fr: 'Caisse', es: 'Caja', pt: 'Caixa', ru: 'Касса', zh: '收银台' },
  'dash.restaurant': { en: 'Restaurant', sw: 'Mkahawa', fr: 'Restaurant', es: 'Restaurante', pt: 'Restaurante', ru: 'Ресторан', zh: '餐厅' },
  'dash.kitchen': { en: 'Kitchen', sw: 'Jiko', fr: 'Cuisine', es: 'Cocina', pt: 'Cozinha', ru: 'Кухня', zh: '厨房' },
  'dash.bar': { en: 'Bar', sw: 'Baa', fr: 'Bar', es: 'Bar', pt: 'Bar', ru: 'Бар', zh: '酒吧' },
  'dash.rooms': { en: 'Room Service', sw: 'Huduma ya Chumba', fr: 'Service aux Chambres', es: 'Servicio a Habitaciones', pt: 'Serviço de Quarto', ru: 'Обслуживание Номеров', zh: '客房服务' },
  'dash.recreation': { en: 'Recreation', sw: 'Burudani', fr: 'Loisirs', es: 'Recreación', pt: 'Recreação', ru: 'Развлечения', zh: '娱乐' },
  'dash.conference': { en: 'Conference', sw: 'Mkutano', fr: 'Conférence', es: 'Conferencia', pt: 'Conferência', ru: 'Конференция', zh: '会议' },
  'dash.stadium': { en: 'Stadium', sw: 'Uwanja', fr: 'Stade', es: 'Estadio', pt: 'Estádio', ru: 'Стадион', zh: '体育场' },
  'dash.laundry': { en: 'Laundry', sw: 'Dobi', fr: 'Blanchisserie', es: 'Lavandería', pt: 'Lavanderia', ru: 'Прачечная', zh: '洗衣' },
  'dash.supermarket': { en: 'Supermarket', sw: 'Duka Kuu', fr: 'Supermarché', es: 'Supermercado', pt: 'Supermercado', ru: 'Супермаркет', zh: '超市' },
  'dash.tours': { en: 'Tours', sw: 'Safari', fr: 'Excursions', es: 'Tours', pt: 'Tours', ru: 'Экскурсии', zh: '旅游' },
  'dash.inventory': { en: 'Inventory', sw: 'Hifadhi', fr: 'Inventaire', es: 'Inventario', pt: 'Inventário', ru: 'Инвентарь', zh: '库存' },
  'dash.accounting': { en: 'Accounting', sw: 'Uhasibu', fr: 'Comptabilité', es: 'Contabilidad', pt: 'Contabilidade', ru: 'Бухгалтерия', zh: '会计' },
  'dash.reports': { en: 'Reports', sw: 'Ripoti', fr: 'Rapports', es: 'Informes', pt: 'Relatórios', ru: 'Отчёты', zh: '报告' },
  'dash.users': { en: 'Users', sw: 'Watumiaji', fr: 'Utilisateurs', es: 'Usuarios', pt: 'Usuários', ru: 'Пользователи', zh: '用户' },
  'dash.settings': { en: 'Settings', sw: 'Mipangilio', fr: 'Paramètres', es: 'Configuración', pt: 'Configurações', ru: 'Настройки', zh: '设置' },
  'dash.audit': { en: 'Audit Logs', sw: 'Kumbukumbu za Ukaguzi', fr: 'Journaux d\'Audit', es: 'Registros de Auditoría', pt: 'Registros de Auditoria', ru: 'Журнал Аудита', zh: '审计日志' },
  // COMMON
  'common.search': { en: 'Search', sw: 'Tafuta', fr: 'Rechercher', es: 'Buscar', pt: 'Buscar', ru: 'Поиск', zh: '搜索' },
  'common.save': { en: 'Save', sw: 'Hifadhi', fr: 'Enregistrer', es: 'Guardar', pt: 'Salvar', ru: 'Сохранить', zh: '保存' },
  'common.cancel': { en: 'Cancel', sw: 'Ghairi', fr: 'Annuler', es: 'Cancelar', pt: 'Cancelar', ru: 'Отмена', zh: '取消' },
  'common.edit': { en: 'Edit', sw: 'Hariri', fr: 'Modifier', es: 'Editar', pt: 'Editar', ru: 'Изменить', zh: '编辑' },
  'common.delete': { en: 'Delete', sw: 'Futa', fr: 'Supprimer', es: 'Eliminar', pt: 'Excluir', ru: 'Удалить', zh: '删除' },
  'common.add': { en: 'Add', sw: 'Ongeza', fr: 'Ajouter', es: 'Agregar', pt: 'Adicionar', ru: 'Добавить', zh: '添加' },
  'common.view': { en: 'View', sw: 'Angalia', fr: 'Voir', es: 'Ver', pt: 'Ver', ru: 'Просмотр', zh: '查看' },
  'common.status': { en: 'Status', sw: 'Hali', fr: 'Statut', es: 'Estado', pt: 'Status', ru: 'Статус', zh: '状态' },
  'common.actions': { en: 'Actions', sw: 'Vitendo', fr: 'Actions', es: 'Acciones', pt: 'Ações', ru: 'Действия', zh: '操作' },
  'common.total': { en: 'Total', sw: 'Jumla', fr: 'Total', es: 'Total', pt: 'Total', ru: 'Итого', zh: '总计' },
  'common.amount': { en: 'Amount', sw: 'Kiasi', fr: 'Montant', es: 'Monto', pt: 'Valor', ru: 'Сумма', zh: '金额' },
  'common.date': { en: 'Date', sw: 'Tarehe', fr: 'Date', es: 'Fecha', pt: 'Data', ru: 'Дата', zh: '日期' },
  'common.name': { en: 'Name', sw: 'Jina', fr: 'Nom', es: 'Nombre', pt: 'Nome', ru: 'Имя', zh: '名称' },
  'common.loading': { en: 'Loading...', sw: 'Inapakia...', fr: 'Chargement...', es: 'Cargando...', pt: 'Carregando...', ru: 'Загрузка...', zh: '加载中...' },
  'common.no_data': { en: 'No data available', sw: 'Hakuna data', fr: 'Aucune donnée', es: 'Sin datos', pt: 'Sem dados', ru: 'Нет данных', zh: '暂无数据' },
  'common.confirm': { en: 'Confirm', sw: 'Thibitisha', fr: 'Confirmer', es: 'Confirmar', pt: 'Confirmar', ru: 'Подтвердить', zh: '确认' },
  'common.print': { en: 'Print', sw: 'Chapisha', fr: 'Imprimer', es: 'Imprimir', pt: 'Imprimir', ru: 'Печать', zh: '打印' },
  // AUTH
  'auth.email': { en: 'Email', sw: 'Barua Pepe', fr: 'Email', es: 'Correo', pt: 'Email', ru: 'Email', zh: '邮箱' },
  'auth.password': { en: 'Password', sw: 'Nywila', fr: 'Mot de passe', es: 'Contraseña', pt: 'Senha', ru: 'Пароль', zh: '密码' },
  'auth.login': { en: 'Sign In', sw: 'Ingia', fr: 'Se Connecter', es: 'Iniciar Sesión', pt: 'Entrar', ru: 'Войти', zh: '登录' },
  'auth.register': { en: 'Create Account', sw: 'Fungua Akaunti', fr: 'Créer un Compte', es: 'Crear Cuenta', pt: 'Criar Conta', ru: 'Создать Аккаунт', zh: '创建账户' },
  'auth.forgot': { en: 'Forgot Password?', sw: 'Umesahau Nywila?', fr: 'Mot de passe oublié?', es: '¿Olvidó su contraseña?', pt: 'Esqueceu a senha?', ru: 'Забыли пароль?', zh: '忘记密码？' },
  // ABOUT
  'about.title': { en: 'About Grand Luxe', sw: 'Kuhusu Grand Luxe', fr: 'À Propos de Grand Luxe', es: 'Acerca de Grand Luxe', pt: 'Sobre Grand Luxe', ru: 'О Grand Luxe', zh: '关于 Grand Luxe' },
  'about.subtitle': { en: 'A Legacy of Excellence Since 1995', sw: 'Urithi wa Ubora Tangu 1995', fr: 'Un Héritage d\'Excellence Depuis 1995', es: 'Un Legado de Excelencia Desde 1995', pt: 'Um Legado de Excelência Desde 1995', ru: 'Наследие Совершенства с 1995 года', zh: '自1995年以来的卓越传承' },
  'about.desc': { en: 'Grand Luxe Hotels & Resorts has been redefining luxury hospitality for nearly three decades. Our commitment to excellence, personalized service, and unforgettable experiences sets us apart.', sw: 'Grand Luxe Hotels & Resorts imekuwa ikibadilisha uzoefu wa ukalamu wa kifahari kwa karibu miaka thelathini. Azma yetu ya ubora, huduma ya kibinafsi, na uzoefu usiosahaulika inatutofautisha.', fr: 'Grand Luxe Hotels & Resorts redéfinit l\'hôtellerie de luxe depuis près de trois décennies. Notre engagement envers l\'excellence et les expériences inoubliables nous distingue.', es: 'Grand Luxe Hotels & Resorts ha estado redefiniendo la hospitalidad de lujo durante casi tres décadas. Nuestro compromiso con la excelencia nos distingue.', pt: 'Grand Luxe Hotels & Resorts tem redefinido a hospitalidade de luxo por quase três décadas. Nosso compromisso com a excelência nos diferencia.', ru: 'Grand Luxe Hotels & Resorts переопределяет роскошное гостеприимство почти три десятилетия. Наша приверженность к совершенству выделяет нас.', zh: 'Grand Luxe Hotels & Resorts近三十年来一直在重新定义豪华酒店业。我们对卓越的承诺使我们与众不同。' },
};

export function translate(key: string, lang: Language): string {
  const entry = translations[key];
  if (!entry) return key;
  return entry[lang] || entry['en'] || key;
}
