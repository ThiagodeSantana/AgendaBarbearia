const DB = {
  users: [
    { id:1, name:'João',   lname:'Silva',  email:'joao@email.com',   phone:'(11) 99000-0001', pass:'123456', role:'client' },
    { id:2, name:'Carlos', lname:'Souza',  email:'carlos@email.com', phone:'(11) 99000-0002', pass:'123456', role:'client' },
    { id:3, name:'Admin',  lname:'',       email:'admin@barber.com', phone:'',                pass:'admin',  role:'admin'  },
  ],
  services: [
    { id:1, ico:'✂',  name:'Corte Social',   desc:'Corte clássico e elegante para o dia a dia.',          price:45, dur:45 },
    { id:2, ico:'💈', name:'Degradê',         desc:'Transição suave e moderna, acabamento perfeito.',       price:55, dur:50 },
    { id:3, ico:'🧔', name:'Barba',           desc:'Modelagem e hidratação completa da barba.',             price:40, dur:35 },
    { id:4, ico:'⭐', name:'Corte + Barba',   desc:'Combo completo com desconto especial.',                price:85, dur:80 },
    { id:5, ico:'👁', name:'Sobrancelha',     desc:'Design e alinhamento preciso de sobrancelha.',          price:20, dur:20 },
    { id:6, ico:'🎨', name:'Pigmentação',     desc:'Cobertura de fios brancos com pigmento natural.',       price:70, dur:60 },
  ],
  appointments: [
    { id:1, uid:1, sid:2, date:'2026-02-28', time:'09:00', status:'confirmed' },
    { id:2, uid:1, sid:4, date:'2026-03-05', time:'14:30', status:'pending'   },
    { id:3, uid:2, sid:1, date:'2026-02-27', time:'10:30', status:'completed' },
    { id:4, uid:2, sid:3, date:'2026-02-27', time:'11:30', status:'confirmed' },
  ],
};

let current = null;   // logged-in user
let pick = { svc:null, date:null, time:null };
let cal  = { y: new Date().getFullYear(), m: new Date().getMonth() };