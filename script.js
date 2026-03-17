async function search(){

let playerName =
document.getElementById("playerInput").value

let playerResponse = await fetch(
`https://www.balldontlie.io/api/v1/players?search=${playerName}`
)

let playerData = await playerResponse.json()

let player = playerData.data[0]

if(!player){
document.getElementById("results").innerHTML =
"Player not found"
return
}

let statsResponse = await fetch(
`https://www.balldontlie.io/api/v1/stats?player_ids[]=${player.id}&per_page=5`
)

let statsData = await statsResponse.json()

let totalPts = 0
let totalReb = 0
let totalAst = 0

statsData.data.forEach(game => {
totalPts += game.pts
totalReb += game.reb
totalAst += game.ast
})

let games = statsData.data.length

let avgPts = (totalPts/games).toFixed(1)
let avgReb = (totalReb/games).toFixed(1)
let avgAst = (totalAst/games).toFixed(1)

document.getElementById("results").innerHTML = `
<h2>${player.first_name} ${player.last_name}</h2>
<p>Last 5 Games</p>
<p>PTS: ${avgPts}</p>
<p>REB: ${avgReb}</p>
<p>AST: ${avgAst}</p>
`

}
