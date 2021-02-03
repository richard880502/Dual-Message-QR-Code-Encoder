$(document).ready(function () {
  var config = {
    apiKey: "AIzaSyBUImK1HGCS_I-fhSB3ddlFAeqG0A7qGvg",
    authDomain: "decode-166dc.firebaseapp.com",
    databaseURL: "https://decode-166dc.firebaseio.com",
    projectId: "decode-166dc",
    storageBucket: "decode-166dc.appspot.com",
    messagingSenderId: "383506485729",
    appId: "1:383506485729:web:5611ae7dc9907891e482a0",
    measurementId: "G-1X4P6ZK0PJ"
  };
  firebase.initializeApp(config);
  firebase.analytics();

  // Get a reference to the storage service, which is used to create references in your storage bucket
  var storage = firebase.storage();

  // Create a storage reference from our storage service
  var storageRef = storage.ref();
  var qr_size = 0;

  function listname() {

    //clear the page
    $("#data").empty();

    // Get user name
    var databasename = "decode-166dc";
    var name = firebase.database().ref("/");
    //Map < dynamic, dynamic > map = snapshot.val();
    //map = new Map(snapshot.val());
    //map.forEach(function (key, value) {
    // print('$key: $value');
    //});
    //console.log(snapshot.name());
    name.once("value", function (snapshot) {

      var list = getParent(snapshot);
      console.log(list);
      $("#data").append("name:\n");
      $("#data").append(list + "\n");
    });
  }

  function getdata() {
    $(".row").show();
    //clear the page
    $("#data").empty();
    // Get user name
    var username = document.getElementById("username").value;
    //Get size
    var sizeRef = firebase.database().ref(username + "/size");
    sizeRef.once('value', function (snapshot) {
      var data = snapshot.val();
      console.log(data);
      qr_size = data;
    });
    // Get bit data  
    var docRef = firebase.database().ref(username + "/decode");
    docRef.once('value', function (snapshot) {
      var data = snapshot.val();
      console.log(data);
      for (var i = 1; i < data.length + 1; i++) {
        $("#data").append(data[i - 1]);
        if (i % qr_size == 0)
          $("#data").append("\n")
      }
    });

    //console.log(qr_size);
    // Get bit picture
    var imagesRef = storageRef.child(username + '/scan.jpg');
    imagesRef.getDownloadURL().then(function (url) {
      // `url` is the download URL for 'images/stars.jpg'
      // Or inserted into an <img> element:
      $("#pic").attr("src", url);
      var img = document.getElementById('pic');
      img.style.left = "-300px";
    }).catch(function (error) {
      // Handle any errors
      switch (error.code) {
        case 'storage/object-not-found':
          // File doesn't exist
          alert("使用者名稱不存在或錯誤,請重新輸入");
          break;
      }
    });
  }

  function downloaddata(id) {

    var content = $(id).text();
    // any kind of extension (.txt,.cpp,.cs,.bat)
    var filename = "download.txt";

    var blob = new Blob([content], {
      type: "text/plain;charset=utf-8"
    });

    saveAs(blob, filename);
  }

  function downloadphoto() {

    var username = document.getElementById("username").value;
    var imagesRef = storageRef.child(username + '/scan.jpg');
    imagesRef.getDownloadURL().then(function (url) {
      // `url` is the download URL for 'images/stars.jpg'
      // This can be downloaded directly:
      var xhr = new XMLHttpRequest();
      xhr.responseType = 'blob';
      xhr.onload = function (event) {
        var blob = xhr.response;
      };
      xhr.open('GET', url);

      let image = new Image();
      image.setAttribute('crossOrigin', 'anonymous')
      image.src = url
      image.onload = () => {
        let canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        let ctx = canvas.getContext('2d')
        ctx.drawImage(image, 0, 0, image.width, image.height)
        canvas.toBlob((blob) => {
          let url = URL.createObjectURL(blob)
          aDownload(url)
          // 用完釋放URL對象
          URL.revokeObjectURL(url)
        })
      }
    }).catch(function (error) { });
  }

  function svgDataURL(svg) {
    var svgAsXML = (new XMLSerializer).serializeToString(svg);
    return "data:image/svg+xml," + encodeURIComponent(svgAsXML);
  }

  function aDownload(href) {
    let eleLink = document.createElement('a')
    eleLink.download = "scan"
    eleLink.href = href
    eleLink.click()
    eleLink.remove()
  }

  function Qrgenerations() {
    $("#qrcode").html("");
    var input = "https://www.yzu.edu.tw/index.php/tw/";
    console.log(input);
    const codeWriter = new ZXing.BrowserQRCodeSvgWriter();
    // you can get a SVG element.
    //const svgElement = codeWriter.write(input, 300, 300);
    // or render it directly to DOM.
    codeWriter.writeToDom('#qrcode', input, 300, 300);
  }

  function svgTopng(link) {
    var svg = link;
    var svgData = new XMLSerializer().serializeToString(svg);

    var canvas = document.createElement("canvas");
    var ctx = canvas.getContext("2d");

    var img = document.createElement("img");
    img.setAttribute("src", "data:image/svg+xml;base64," + btoa(svgData));

    img.onload = function () {
      ctx.drawImage(img, 0, 0);

      // Now is done
      console.log(canvas.toDataURL("image/png"));
    };
    return canvas.toDataURL("image/png");
  }

  function compare() {
    var formfirebase = document.getElementById("data").innerHTML;
    var far = document.getElementById("bit_Far").innerHTML;
    var near = document.getElementById("bit_Near").innerHTML;
    var countA = new Array(formfirebase.length);
    var countB = new Array(formfirebase.length);
    //far = far.replace(/\s*/g,"")
    //near = near.replace(/\s*/g,"")
    //formfirebase = formfirebase.replace(/\s*/g,"")
    if (far.length != formfirebase.length)
      return;
    for (var i = 0; i < formfirebase.length; i++) {
      if (formfirebase[i] != far[i])
        countA[i] = 1;
      if (formfirebase[i] != near[i])
        countB[i] = 1;
    }
    $("#bit_Far").empty();
    $("#bit_Near").empty();
    for (var i = 0; i < formfirebase.length; i++) {
      if (countA[i] == 1) {
        $("#bit_Far").append("<font color='#FF0000'>" + far[i]);
        $("#bit_Far").append("</font>");
      } else {
        $("#bit_Far").append(far[i]);
      }
      if (countB[i] == 1) {
        $("#bit_Near").append("<font color='#FF0000'>" + near[i]);
        $("#bit_Far").append("</font>");
      } else {
        $("#bit_Near").append(near[i])
      }
    }
  }

  $("#getbit").click(function () {
    getdata();
  });
  $("#download_bit").click(function () {
    downloaddata("#data");
  });
  $("#download_pic").click(function () {
    compare()
  });
  $("#getQR").click(function () {
    var svg = document.querySelector("#qrcode-svg");
    /*//var svgString = new XMLSerializer().serializeToString(document.querySelector('qrcode-canvas'));

    var DOMURL = self.URL || self.webkitURL || self;
    var qr = new Blob([svg], {type: "image/svg+xml;charset=utf-8"});
    var url = DOMURL.createObjectURL(qr);*/

    //aDownload(svgTopng(svg));
    aDownload(svgTopng(svg));
  });
});