let rainData = null;
const targetUrl = 'https://wic.gov.taipei/OpenData/API/Rain/Get?stationNo=&loginId=open_rain&dataKey=85452C1D';
// 使用 allorigins.win 作為 CORS 代理伺服器，並使用 encodeURIComponent 處理網址
const apiUrl = 'https://api.allorigins.win/raw?url=' + encodeURIComponent(targetUrl);
let lastUpdate = "";

let myMap;
let canvas;
let mappa;

// 地圖初始設定：以台北市為中心
const options = {
  lat: 25.0478,
  lng: 121.5319,
  zoom: 12,
  style: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
};

function setup() {
  // 建立畫布並啟動地圖
  canvas = createCanvas(windowWidth, windowHeight);
  mappa = new Mappa('Leaflet');
  myMap = mappa.tileMap(options);
  myMap.overlay(canvas);
  
  // 初始抓取資料
  fetchRainData();
  
  // 設定每 10 分鐘自動更新
  setInterval(fetchRainData, 600000);
  
  textAlign(LEFT, TOP);
}

function fetchRainData() {
  // 使用 p5.js 的 loadJSON 處理 API 請求
  loadJSON(apiUrl, (data) => {
    // 防呆處理：有些 API 會將陣列包在 Data 屬性中
    if (Array.isArray(data)) {
      rainData = data;
    } else if (data && data.Data && Array.isArray(data.Data)) {
      rainData = data.Data;
    }
    
    lastUpdate = new Date().toLocaleTimeString();
  }, (err) => {
    console.error("API 抓取失敗:", err);
  });
}

function draw() {
  // 清除畫布，讓底層地圖顯示出來
  clear();
  
  if (!rainData) {
    fill(0);
    textSize(18);
    textAlign(CENTER, CENTER);
    text("資料讀取中...", width / 2, height / 2);
    return;
  }

  // 繪製所有的觀測站點
  for (let i = 0; i < rainData.length; i++) {
    let station = rainData[i];
    
    // 檢查是否有經緯度資料 (API 欄位為 lat, lon)
    if (station.lat && station.lon) {
      // 將經緯度轉換為畫布上的像素座標
      const pos = myMap.latLngToPixel(station.lat, station.lon);
      
      // 繪製站點圓點
      let rainVal = station.rain !== null ? station.rain : 0;
      
      // 根據雨量改變顏色：沒雨藍色，大雨紅色
      if (rainVal > 0) {
        fill(255, 50, 50, 200); // 紅色 (有雨)
      } else {
        fill(50, 150, 255, 200); // 藍色 (無雨)
      }
      
      noStroke();
      ellipse(pos.x, pos.y, 12, 12);
      
      // 當滑鼠移動到圓點上方時（半徑 6 像素內），才顯示站名與雨量
      if (dist(mouseX, mouseY, pos.x, pos.y) < 6) {
        fill(0); // 黑色文字
        stroke(255); // 白色描邊增加可讀性
        strokeWeight(2);
        textSize(14); // 稍微放大字體方便閱讀
        textAlign(CENTER, BOTTOM);
        text(station.stationName + " (" + rainVal + "mm)", pos.x, pos.y - 10);
      }
    }
  }

  // 繪製頂部資訊欄
  fill(45, 45, 60);
  noStroke();
  rect(0, 0, width, 50);
  
  fill(255);
  textSize(20);
  textAlign(LEFT, CENTER);
  text("台北市即時雨量地圖 (共 " + rainData.length + " 站)", 20, 25);

  textSize(14);
  textAlign(RIGHT, CENTER);
  text("最後更新: " + lastUpdate, width - 20, 25);
}

function windowResized() {
  // 視窗大小改變時同步調整畫布
  resizeCanvas(windowWidth, windowHeight);
}
