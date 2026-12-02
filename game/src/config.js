export const CROPS = [
  {name:'Carrot', color:'#ed8c43', days:2, price:8, cost:3, unlock:1, season:0},
  {name:'Strawberry', color:'#d95458', days:3, price:13, cost:4, unlock:1, season:0},
  {name:'Sunflower', color:'#e9bb42', days:3, price:15, cost:5, unlock:2, season:1},
  {name:'Tomato', color:'#df6245', days:4, price:18, cost:6, unlock:1, season:1},
  {name:'Pumpkin', color:'#d97737', days:5, price:28, cost:8, unlock:3, season:2}
];
export const SEASONS = [
  {name:'Spring', grass:'#b9cf8b', dark:'#799b67', sky:'#e7efce'},
  {name:'Summer', grass:'#9ec77e', dark:'#60945f', sky:'#e4efd1'},
  {name:'Autumn', grass:'#d3bd7b', dark:'#a48457', sky:'#f2dfb7'},
  {name:'Winter', grass:'#c9d9ce', dark:'#8ba9a1', sky:'#e5efea'}
];
export const BEDS = Array.from({length:12}, (_,i)=>({x:335+(i%4)*145,y:244+Math.floor(i/4)*118}));
export const DAY_SECONDS = 35;
