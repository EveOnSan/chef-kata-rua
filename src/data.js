// ข้อมูลอาหารทั้งหมด — ปรับสมดุลเกมที่ไฟล์นี้
// หน่วยความยาวในเกม: 1 หน่วย = 10 ซม. (แรงโน้มถ่วงจึงเป็น 98.1)
// count = ชิ้นต่อการหยิบ 1 ครั้ง, g = กรัมต่อชิ้น, sec = วินาทีจนสุกพอดีบนไฟกลาง
// raw/cook = สีคูณตอนดิบ/สุก, brown = เกรียมง่ายแค่ไหน, rho = ความหนาแน่นเทียบน้ำ
export const ING = {
  rice:{name:'ข้าวสวย',group:'แป้ง',count:320,g:.9,sec:9,shape:['ball',.055],raw:[1,1,.98],cook:[1,.985,.93],brown:.5,rho:1.1,rawOk:true},
  noodle:{name:'เส้นเล็ก',group:'แป้ง',count:20,g:7,sec:9,shape:['ball',.19],raw:[1,.99,.95],cook:[1,1,.99],brown:.5,rho:1.08},
  egg:{name:'ไข่ไก่',group:'เนื้อสัตว์',count:1,g:50,sec:40,shape:['hull'],raw:[1,1,1],cook:[1,1,1],brown:0,rho:1.06},
  pork:{name:'หมูชิ้น',group:'เนื้อสัตว์',count:9,g:12,sec:12,shape:['box',.2,.045,.14],raw:[.9,.43,.42],cook:[.66,.5,.39],brown:1,rho:1.06},
  minced:{name:'หมูสับ',group:'เนื้อสัตว์',count:26,g:5,sec:9,shape:['ball',.11],raw:[.86,.42,.4],cook:[.6,.44,.34],brown:1,rho:1.05},
  chicken:{name:'อกไก่',group:'เนื้อสัตว์',count:10,g:12,sec:13,shape:['box',.17,.1,.13],raw:[.98,.74,.68],cook:[.88,.76,.6],brown:1,rho:1.06},
  shrimp:{name:'กุ้ง',group:'เนื้อสัตว์',count:6,g:16,sec:9,shape:['box',.2,.07,.18],raw:[.6,.66,.68],cook:[1,.56,.33],brown:.6,rho:1.05},
  squid:{name:'ปลาหมึก',group:'เนื้อสัตว์',count:9,g:9,sec:7,shape:['cyl',.05,.18],raw:[.88,.86,.9],cook:[1,.97,.93],brown:.6,rho:1.05},
  fishball:{name:'ลูกชิ้นปลา',group:'เนื้อสัตว์',count:7,g:12,sec:9,shape:['ball',.155],raw:[.96,.94,.88],cook:[1,.99,.94],brown:.9,rho:.97},
  garlic:{name:'กระเทียมสับ',group:'เครื่องหอม',count:16,g:.7,sec:5,shape:['ball',.05],raw:[1,.96,.8],cook:[.93,.74,.4],brown:.8,rho:1.05},
  chili:{name:'พริกขี้หนู',group:'เครื่องหอม',count:12,g:.8,sec:6,shape:['ball',.055],raw:[1,1,1],cook:[.85,.8,.7],brown:1,rho:.95,rawOk:true,spicy:.35},
  basil:{name:'ใบกะเพรา',group:'ผัก',count:16,g:.8,sec:3.5,shape:['box',.13,.012,.08],raw:[1,1,1],cook:[.5,.6,.42],brown:.9,rho:.8,rawOk:true},
  onion:{name:'หอมใหญ่',group:'ผัก',count:11,g:6,sec:8,shape:['box',.16,.06,.07],raw:[1,1,1],cook:[.98,.9,.68],brown:1,rho:1},
  tomato:{name:'มะเขือเทศ',group:'ผัก',count:6,g:14,sec:8,shape:['box',.17,.09,.09],raw:[1,1,1],cook:[.95,.75,.65],brown:.6,rho:.99,rawOk:true},
  carrot:{name:'แครอท',group:'ผัก',count:11,g:5,sec:11,shape:['cyl',.028,.13],raw:[1,1,1],cook:[1,.85,.65],brown:.8,rho:1.04},
  kale:{name:'คะน้า',group:'ผัก',count:11,g:5,sec:6,shape:['box',.2,.025,.12],raw:[1,1,1],cook:[.55,.85,.45],brown:.8,rho:.92},
  longbean:{name:'ถั่วฝักยาว',group:'ผัก',count:13,g:3.5,sec:7,shape:['cap',.1,.04],raw:[1,1,1],cook:[.75,.95,.6],brown:.8,rho:.97},
  sprout:{name:'ถั่วงอก',group:'ผัก',count:16,g:2,sec:3.5,shape:['cap',.12,.035],raw:[1,1,1],cook:[.95,.92,.82],brown:.7,rho:.95,rawOk:true},
  springonion:{name:'ต้นหอม',group:'ผัก',count:18,g:.9,sec:3,shape:['cyl',.045,.045],raw:[1,1,1],cook:[.7,.85,.5],brown:1,rho:.75,rawOk:true},
  coriander:{name:'ผักชี',group:'ผัก',count:9,g:1,sec:3,shape:['box',.13,.02,.09],raw:[1,1,1],cook:[.55,.7,.45],brown:1,rho:.75,rawOk:true},
  mushroom:{name:'เห็ดฟาง',group:'ผัก',count:9,g:8,sec:8,shape:['box',.13,.07,.12],raw:[1,1,1],cook:[.8,.72,.6],brown:.9,rho:.9},
  lemongrass:{name:'ตะไคร้',group:'เครื่องหอม',count:7,g:4,sec:8,shape:['cap',.13,.05],raw:[1,1,1],cook:[.88,.9,.7],brown:.7,rho:.95},
  galangal:{name:'ข่า',group:'เครื่องหอม',count:6,g:5,sec:8,shape:['cyl',.022,.17],raw:[1,1,1],cook:[.92,.86,.7],brown:.7,rho:1.02},
  kaffir:{name:'ใบมะกรูด',group:'เครื่องหอม',count:6,g:.8,sec:4,shape:['box',.22,.012,.1],raw:[1,1,1],cook:[.62,.7,.4],brown:.9,rho:.8,rawOk:true},
  // ชนิดที่เกิดจากการปรุงไข่ (ไม่อยู่บนชั้น)
  boiled:{name:'ไข่ต้ม',hidden:true,g:50,sec:40,shape:['hull'],raw:[1,1,1],cook:[1,1,1],brown:0,rho:1.04},
  curd:{name:'ไข่คน',hidden:true,g:4,sec:4,shape:['ball',.1],raw:[1,.8,.3],cook:[1,.84,.36],brown:.45,rho:1},
  ribbon:{name:'ไข่ฝอยในน้ำ',hidden:true,g:4,sec:3,shape:['box',.2,.015,.05],raw:[1,.93,.6],cook:[1,.95,.72],brown:.6,rho:.96},
  poached:{name:'ไข่ดาวน้ำ',hidden:true,g:50,sec:16,shape:['box',.27,.12,.24],raw:[.97,.95,.88],cook:[1,1,1],brown:0,rho:.96},
};
export const SHELF = Object.keys(ING).filter(k=>!ING[k].hidden);

// เครื่องปรุง: visc = ความหนืด (mPa·s ที่แรงเฉือนต่ำ), yieldS = แรงเค้นคราก (Pa) ค่ามากกองเป็นก้อนไม่ไหล
// salt/sweet/sour = กรัมต่อ 1 มล. (หรือต่อ 1 กรัมสำหรับของแห้ง), flow = มล./วินาที
export const SAUCE = {
  stock:{name:'น้ำซุป',mode:'pour',flow:230,visc:1,yieldS:0,col:0xd9c48a,strength:.12,salt:.001,water:1,note:'ใสเท่าน้ำ ไหลพุ่งและแตกกระเซ็น'},
  oil:{name:'น้ำมันพืช',mode:'pour',flow:14,visc:60,yieldS:0,col:0xf0c040,strength:.02,oil:1,note:'หนืดกว่าน้ำราว 60 เท่า ไหลเป็นสายเรียบ'},
  fish:{name:'น้ำปลา',mode:'dash',flow:7,visc:2,yieldS:0,col:0x8a3f10,strength:1.2,salt:.24,water:.75,note:'ใส เหยาะออกเป็นหยด'},
  soy:{name:'ซีอิ๊วขาว',mode:'dash',flow:7,visc:5,yieldS:0,col:0x3a1406,strength:2.5,salt:.17,sweet:.02,water:.75,note:'ใส เหยาะออกเป็นหยด'},
  dark:{name:'ซีอิ๊วดำหวาน',mode:'pour',flow:6,visc:3000,yieldS:2,col:0x140502,strength:9,salt:.05,sweet:.55,water:.35,note:'ข้นเหมือนน้ำเชื่อม ยืดเป็นสายดำเงา'},
  oyster:{name:'ซอสหอยนางรม',mode:'squeeze',flow:9,visc:9000,yieldS:9,col:0x2a0f05,strength:4,salt:.11,sweet:.13,water:.6,note:'ข้น ไหลช้า ค่อยๆ แผ่ออก'},
  ketchup:{name:'ซอสมะเขือเทศ',mode:'squeeze',flow:12,visc:50000,yieldS:15,col:0xb01508,strength:3,salt:.025,sweet:.23,sour:.015,water:.7,note:'ต้องออกแรงบีบถึงจะไหล แล้วกองเป็นก้อนไม่แผ่'},
  paste:{name:'น้ำพริกเผา',mode:'spoon',flow:12,visc:90000,yieldS:60,col:0x7a1604,mix:0xdd3c08,strength:11,salt:.04,sweet:.2,sour:.012,oil:.25,water:.2,spicy:.02,note:'เนื้อเหนียวข้น ตักเป็นช้อน คลิกละ 1 ช้อน'},
  lime:{name:'น้ำมะนาว',mode:'dash',flow:14,visc:1.5,yieldS:0,col:0xd8dc8c,strength:.3,sour:.06,sweet:.015,water:.92,note:'ใสเหมือนน้ำ'},
  vinegar:{name:'น้ำส้มพริกดอง',mode:'dash',flow:10,visc:1.2,yieldS:0,col:0xe6dfa8,strength:.2,sour:.05,spicy:.004,water:.94,note:'ใสเหมือนน้ำ'},
  sugar:{name:'น้ำตาลทราย',mode:'shake',flow:5,grain:.024,col:0xffffff,strength:.02,sweet:1,note:'เม็ดร่วน โรยแล้วกระเด้ง ละลายเมื่อเจอความร้อน'},
  salt:{name:'เกลือ',mode:'shake',flow:1.6,grain:.017,col:0xffffff,strength:.02,salt:1,note:'เค็มจัด โรยทีละนิด'},
  flake:{name:'พริกป่น',mode:'shake',flow:1.6,grain:.024,col:0x9c1a06,strength:4,spicy:.5,note:'เกล็ดแห้ง ลอยบนน้ำซุป'},
  pepper:{name:'พริกไทยป่น',mode:'shake',flow:1,grain:.015,col:0x4a3c2c,strength:1,spicy:.15,note:'ผงละเอียด'},
};

// เกณฑ์รสชาติเป็นกรัมต่ออาหาร 100 กรัม [ต่ำสุดที่อร่อย, สูงสุดที่อร่อย]
// need: แต่ละแถวขออย่างน้อย 1 อย่างในกลุ่ม
export const MENU = [
  {id:'friedrice',name:'ข้าวผัด',en:'Khao Phat',dish:'plate',vessel:'wok',
   desc:'ข้าวร่วนเป็นเม็ด หอมกลิ่นกระทะ มีไข่สีเหลืองแทรกทั่วจาน',
   need:[['rice'],['egg'],['garlic'],['onion'],['pork','chicken','shrimp','squid','minced'],['kale','springonion','carrot']],bonus:['tomato','coriander'],
   taste:{salt:[.65,1.2],sweet:[.25,1.6],sour:[0,.25]},
   steps:['เปิดไฟกลาง ใส่น้ำมัน แล้วเจียวกระเทียม','ใส่เนื้อสัตว์ ผัดจนเปลี่ยนสี','ตอกไข่ลงกระทะ แล้วรีบคนให้เป็นเศษไข่','ใส่ข้าวและผัก ผัดหรือกระดกกระทะให้ทั่ว','ปรุงด้วยซีอิ๊วขาวและน้ำตาล ชิมแล้วตักใส่จาน']},
  {id:'krapao',name:'ผัดกะเพรา',en:'Phat Kaphrao',dish:'plate',vessel:'wok',
   desc:'เผ็ดร้อน หอมใบกะเพรา ราดข้าวสวยร้อนๆ โปะไข่ดาวขอบกรอบ',
   need:[['minced','pork','chicken','shrimp','squid'],['garlic'],['chili'],['basil'],['rice']],bonus:['egg','longbean'],exclude:['rice'],
   taste:{salt:[.8,1.6],sweet:[.4,2.6],sour:[0,.25]},
   steps:['ทอดไข่ดาวในน้ำมันร้อนก่อน แล้วตักใส่จาน','ผัดกระเทียมกับพริกให้หอม','ใส่เนื้อสัตว์ ผัดจนสุก','ปรุงด้วยซอสหอยนางรม น้ำปลา น้ำตาล','ปิดไฟ ใส่ใบกะเพรา คลุกเร็วๆ','ตักข้าวสวยใส่จาน แล้วราดกะเพรา']},
  {id:'tomyum',name:'ต้มยำ',en:'Tom Yam',dish:'bowl',vessel:'pot',
   desc:'เปรี้ยวนำ เค็มตาม หอมข่า ตะไคร้ ใบมะกรูด น้ำซุปสีส้มจากน้ำพริกเผา',
   need:[['shrimp','chicken','squid','fishball'],['lemongrass'],['galangal'],['kaffir'],['mushroom'],['chili']],bonus:['tomato','coriander'],
   taste:{salt:[.6,1.25],sweet:[.1,1.4],sour:[.25,.62]},
   steps:['เทน้ำซุปลงหม้อ เปิดไฟแรงจนเดือด','ใส่ข่า ตะไคร้ ใบมะกรูด','ใส่เห็ดและเนื้อสัตว์ ต้มจนสุก','ใส่น้ำพริกเผา น้ำปลา น้ำมะนาว','ชิม แล้วใช้กระบวยตักใส่ชาม']},
  {id:'noodle',name:'ก๋วยเตี๋ยวน้ำใส',en:'Kuai Tiao',dish:'bowl',vessel:'pot',
   desc:'เส้นเล็กนุ่มในน้ำซุปร้อน ลูกชิ้นเด้ง โรยต้นหอม กินคู่ไข่ต้ม',
   need:[['noodle'],['fishball','pork','chicken','shrimp','minced'],['sprout','kale'],['springonion','coriander'],['garlic']],bonus:['egg','squid'],
   taste:{salt:[.55,1.15],sweet:[.15,1.3],sour:[0,.32]},
   steps:['เทน้ำซุปลงหม้อ เปิดไฟจนเดือด','ใส่ไข่ทั้งเปลือก (คลิกขวา) ถ้าอยากได้ไข่ต้ม','ใส่เนื้อสัตว์หรือลูกชิ้น','ใส่เส้น ถั่วงอก ลวกจนนุ่ม','ปรุงรส ใส่ต้นหอม แล้วตักใส่ชาม']},
  {id:'egglab',name:'ห้องทดลองไข่',en:'Egg Lab',dish:'plate',vessel:'wok',lab:true,
   desc:'ไข่ใบเดียวทำได้ 5 แบบ ลองทำให้ครบทุกแบบ',
   need:[['egg']],bonus:[],taste:{salt:[0,3],sweet:[0,3],sour:[0,1]},preset:['egg','rice','minced','onion','tomato','springonion'],
   steps:['ไข่ดาว: ตอกลงน้ำมันร้อน อย่าคน','ไข่เจียว: ตอกใส่ชาม ตีให้เข้ากัน แล้วเทลงกระทะ','ไข่คน: ตอกลงกระทะ แล้วคนตอนไข่ยังเหลว','ไข่ต้ม: วางทั้งเปลือกในน้ำเดือด (คลิกขวา)','ไข่น้ำ: ตอกหรือเทไข่ลงน้ำเดือด แล้วคนวน']},
  {id:'free',name:'โหมดอิสระ',en:'Free Kitchen',dish:'plate',vessel:'wok',free:true,
   desc:'ไม่มีสูตร ไม่มีคะแนน หยิบวัตถุดิบได้ทุกอย่างในครัว ทำอะไรก็ได้ แล้วตั้งชื่อเมนูของคุณเอง',
   need:[],bonus:[],taste:{salt:[.4,1.5],sweet:[0,2.6],sour:[0,.65]},steps:[]},
];
export const EGG_STYLES={fried:'ไข่ดาว',omelette:'ไข่เจียว',scrambled:'ไข่คน',boiled:'ไข่ต้ม',drop:'ไข่น้ำเส้นฝอย'};
export const TOOLS=[
  {id:'hand',name:'มือเปล่า',key:'1'},{id:'spatula',name:'ตะหลิว',key:'2'},{id:'ladle',name:'กระบวย',key:'3'},
  {id:'whisk',name:'ที่ตีไข่',key:'4'},{id:'spoon',name:'ช้อนชิม',key:'5'},{id:'fork',name:'ส้อม',key:'6'}];
