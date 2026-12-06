// Coordinates in 32 px cells. Ground entries are [column, surface row, length, optional tile].
const kingdom = {
  theme:'kingdom', height:270, spawn:[52,224], goal:4760,
  ground:[[0,7,13],[15,7,9],[24,6,10],[36,7,15],[53,7,12],[65,6,8],[75,6,8],
    [85,7,16],[103,6,8],[113,7,12],[126,6,8],[136,7,16]],
  props:[[2,7,'garden-lantern'],[9,7,'flower-bed'],[20,7,'flower-bed'],[31,6,'garden-lantern'],
    [48,7,'flower-bed'],[58,7,'torii-goal'],[69,6,'flower-bed'],[92,7,'garden-lantern'],
    [106,6,'flower-bed'],[121,7,'garden-lantern'],[133,6,'flower-bed'],[149,7,'torii-goal']],
  coins:[[5,6,3],[13,5,2],[25,4,3],[35,5,2],[44,6,3],[53,5,2],[67,4,3],[81,4,3],
    [96,5,3],[102,4,2],[116,6,3],[130,4,2],[143,6,4]],
  boxes:[[8,7,'turbo'],[47,7,'extra-life'],[93,7,'star-maki']],
  foes:[[18,22,7,'mutant',29],[39,44,7,'tempura',33],[58,63,7,'mutant',32],
    [77,81,6,'nigiri',35],[88,91,7,'tempura',35],[117,122,7,'mutant',32],[140,145,7,'nigiri',34]],
  checks:[38,86,114]
};
const factory = {
  theme:'factory',height:270,spawn:[46,224],goal:5860,
  ground:[[0,7,16],[18,7,11],[30,6,12],[44,7,10],[59,7,14],[74,6,7],[83,5,9],
    [94,6,8],[104,7,14],[123,7,12],[137,6,6],[145,6,9],[155,7,11],[168,6,5],[175,7,11]],
  props:[[3,7,'wasabi-vat'],[15,3,'overhead-pipe'],[22,7,'iron-crate'],[38,6,'wasabi-vat'],
    [47,3,'pendant'],[63,7,'wasabi-vat'],[78,6,'iron-crate'],[90,2,'overhead-pipe'],
    [98,6,'iron-crate'],[110,7,'wasabi-vat'],[128,4,'pendant'],[140,6,'iron-crate'],
    [150,6,'wasabi-vat'],[160,3,'overhead-pipe'],[183,7,'final-gate']],
  coins:[[6,6,3],[16,5,2],[30,4,3],[42,4,2],[53,5,2],[61,6,3],[75,4,2],[83,3,3],
    [93,4,2],[103,5,2],[117,5,2],[124,6,3],[136,4,2],[144,4,2],[158,6,3],[168,4,2],[178,6,3]],
  boxes:[[11,7,'turbo'],[67,7,'star-maki'],[115,7,'extra-life'],[162,7,'turbo']],
  movers:[[54,7,2,2,0,3.6],[118,7,2,2,0,3.2],[132,5,2,0,1,3.8]],
  liquid:[[16,2],[42,2],[54,5],[81,2],[92,2],[102,2],[118,5],[135,2],[154,1],[166,2],[173,2]],
  foes:[[6,10,7,'wasabi',44],[19,24,7,'nigiri',45],[32,37,6,'tempura',43],[46,51,7,'mutant',40],
    [62,66,7,'wasabi',50],[85,89,5,'tempura',44],[106,112,7,'nigiri',48],[125,130,7,'wasabi',48],
    [147,152,6,'mutant',45],[158,161,7,'tempura',47],[177,181,7,'wasabi',48]],
  checks:[46,96,126,156]
};
const escape = {
  theme:'escape',height:270,spawn:[48,224],goal:5940,
  ground:[[0,7,12],[14,7,7,'rope-bridge'],[23,6,10],[35,7,7,'cut-stone'],[44,6,9],
    [55,6,5,'rope-bridge'],[62,7,13],[80,7,8],[89,6,5,'cut-stone'],[96,5,6],
    [104,6,5,'rope-bridge'],[111,7,12],[125,6,6],[133,6,8,'cut-stone'],[143,7,8],
    [156,7,7],[165,6,6,'rope-bridge'],[173,6,5],[180,7,10]],
  props:[[3,7,'pier-post'],[10,7,'kitchen-crate'],[27,6,'flower-bed'],[38,7,'pier-post'],
    [49,6,'garden-lantern'],[66,7,'kitchen-crate'],[83,7,'flower-bed'],[98,5,'pier-post'],
    [116,7,'garden-lantern'],[127,6,'flower-bed'],[136,6,'pier-post'],[146,7,'kitchen-crate'],
    [159,7,'flower-bed'],[175,6,'pier-post'],[183,7,'exit-sign'],[186,7,'final-gate']],
  coins:[[5,6,3],[12,5,2],[22,4,2],[33,4,2],[43,4,2],[54,4,2],[61,5,2],[73,5,3],
    [83,6,3],[89,4,2],[96,3,2],[104,4,2],[111,5,3],[124,4,2],[132,4,2],[142,5,2],
    [150,5,3],[164,4,2],[172,4,2],[179,5,2],[184,6,2]],
  boxes:[[8,7,'star-maki'],[70,7,'extra-life'],[119,7,'turbo'],[158,7,'extra-life']],
  movers:[[75,7,3,2,0,3.4],[151,7,3,2,0,3.2]],
  crates:[[25,6],[46,6],[68,7],[86,7],[99,5],[115,7],[138,6],[160,7],[185,7]],
  pickups:[[71,6,'extra-life'],[120,6,'extra-life'],[159,6,'star-maki']],
  foes:[[17,19,7,'nigiri',48],[27,30,6,'tempura',45],[48,51,6,'mutant',48],
    [64,67,7,'wasabi',52],[81,84,7,'nigiri',48],[112,115,7,'tempura',49],[126,129,6,'mutant',46],
    [145,148,7,'wasabi',52],[157,160,7,'tempura',48],[181,183,7,'nigiri',48]],
  checks:[36,64,112,145]
};
const kitchen={
  theme:'kitchen',height:704,spawn:[60,640],goal:582,
  ground:[[0,20,23],[0,16,21,'platform'],[2,12,21,'platform'],[0,8,21,'platform'],[2,4,19,'platform']],
  props:[[3,20,'kitchen-crate'],[10,16,'maki-tray'],[13,12,'kitchen-crate'],[12,8,'maki-tray']],
  ladders:[[19,20,16],[4,16,12],[19,12,8],[4,8,4]],
  coins:[[9,19,3],[11,15,2],[10,11,2],[11,7,2],[10,3,3]]
};
export const levels=[kingdom,factory,kitchen,escape];
