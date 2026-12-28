// Add a calculator by copying an entry. Use a unique route and positive unit factors.
const modules=[
 {id:'dew',name:'Dew point',category:'Weather',formula:'Tᵈ = 243.12γ / (17.62 − γ)',
 explanation:'Estimate the dew point over liquid water using the Magnus approximation. Enter readings from your own weather station.',
 fields:[['T','Air temperature','°C',21],['H','Relative humidity','%',27]],
 calculate({T,H}){
 if(T < -40 || T>60 || H<=0 || H>100)throw Error('Use −40 to 60 °C and humidity above 0% up to 100%.')
 const g=Math.log(H/100)+17.62*T/(243.12+T)
 return {result:243.12*g/(17.62-g),unit:'°C',steps:['γ = ln(RH/100) + 17.62T/(243.12 + T) = '+g.toFixed(5),this.formula],assumptions:'Approximation over water. Below freezing, frost point differs.'}
 }},
 {id:'energy',name:'Kinetic energy',category:'Mechanics',formula:'E = ½mv²',explanation:'Find translational kinetic energy from mass and speed.',
 fields:[['m','Mass','kg',2],['v','Speed','m/s',10]],
 calculate({m,v}){if(m<0||v<0)throw Error('Use nonnegative mass and speed.');return {result:m*v*v/2,unit:'J',steps:['E = 0.5 × '+m+' × '+v+'²'],assumptions:'Classical mechanics, at speeds much smaller than the speed of light.'}}}
]
