/*
 * QR Code generator input demo (TypeScript)
 *
 * Copyright (c) Project Nayuki. (MIT License)
 * https://www.nayuki.io/page/qr-code-generator-library
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 * - The above copyright notice and this permission notice shall be included in
 *   all copies or substantial portions of the Software.
 * - The Software is provided "as is", without warranty of any kind, express or
 *   implied, including but not limited to the warranties of merchantability,
 *   fitness for a particular purpose and noninfringement. In no event shall the
 *   authors or copyright holders be liable for any claim, damages or other
 *   liability, whether in an action of contract, tort or otherwise, arising from,
 *   out of or in connection with the Software or the use or other dealings in the
 *   Software.
 */
"use strict";
var app;
(function (app) {
    function initialize() {
        getElem("loading").style.display = "none";
        getElem("loaded").style.removeProperty("display");
        var elems = document.querySelectorAll("input[type=number], textarea");
        for (var _i = 0, elems_1 = elems; _i < elems_1.length; _i++) {
            var el = elems_1[_i];
            if (el.id.indexOf("version-") != 0)
                el.oninput = redrawQrCode;
        }
        elems = document.querySelectorAll("input[type=radio], input[type=checkbox]");
        for (var _a = 0, elems_2 = elems; _a < elems_2.length; _a++) {
            var el = elems_2[_a];
            el.onchange = redrawQrCode;
        }
        redrawQrCode();
    }
    $("#getbit").click(function () {
        redrawQrCode();
    });
    function redrawQrCode() {
        // Show/hide rows based on bitmap/vector image output
        //var bitmapOutput = getInput("output-format-bitmap").checked;
        var bitmapOutput = 1;
        var scaleRow = getElem("scale-row");
        var svgXmlRow = getElem("svg-xml-row");
        if (bitmapOutput) {
            scaleRow.style.removeProperty("display");
            svgXmlRow.style.display = "none";
        }
        else {
            scaleRow.style.display = "none";
            svgXmlRow.style.removeProperty("display");
        }
        var svgXml = getElem("svg-xml-output");
        svgXml.value = "";
        // Reset output images in case of early termination                 
        var canvas = getElem("qrcode-canvas-far");
        var svg = document.getElementById("qrcode-svg-far");
        var canvas_near = getElem("qrcode-canvas-near");
        var svg_near = document.getElementById("qrcode-svg-near");
        var canvas_mix = getElem("qrcode-canvas-mix");
        var svg_mix = document.getElementById("qrcode-svg-mix");
        canvas_mix.style.display = "none";
        svg_mix.style.display = "none";
        canvas.style.display = "none";
        svg.style.display = "none";
        canvas_near.style.display = "none";
        svg_near.style.display = "none";

        // Returns a QrCode.Ecc object based on the radio buttons in the HTML form.
        function getInputErrorCorrectionLevel() {
            if (getInput("errcorlvl-medium").checked)
                return qrcodegen.QrCode.Ecc.MEDIUM;
            else if (getInput("errcorlvl-quartile").checked)
                return qrcodegen.QrCode.Ecc.QUARTILE;
            else if (getInput("errcorlvl-high").checked)
                return qrcodegen.QrCode.Ecc.HIGH;
            else // In case no radio button is depressed
                return qrcodegen.QrCode.Ecc.LOW;
        }
        //restrict inner scale range              
        $("#scale-input").change(function () {
            $(this).val() % 2 == 0 ? $("#scale-input-inner").attr({ "value": 2, "step": 2, "min": 2 }) : $("#scale-input-inner").attr({ "value": 1, "step": 2, "min": 1 })
            $("#scale-input-inner").attr({ "max": Math.floor($("#scale-input").val() / 2) })
        });

        var inner_scale = inner_scale = parseInt(getInput("scale-input-inner").value, 10);
        var scale = parseInt(getInput("scale-input").value, 10);
        // Get form inputs and compute QR Code
        var ecl = getInputErrorCorrectionLevel();
        var text = getElem("text-input").value;
        var textB = getElem("text-input2").value;
        var segs = qrcodegen.QrSegment.makeSegments(text);
        var segsB = qrcodegen.QrSegment.makeSegments(textB);
        //var minVer = parseInt(getInput("version-min-input").value, 10);
        var minVer = 1;
        //var maxVer = parseInt(getInput("version-max-input").value, 10);
        var maxVer = 40;
        var mask = parseInt(getInput("mask-input").value, 10);
        //var boostEcc = getInput("boost-ecc-input").checked;
        var boostEcc = true;
        //decide using which qrcode's version as minversion
        var segs_mix = text.length > textB.length ? segs : segsB;
        var mix_version = qrcodegen.QrCode.getVersion(segs_mix, ecl, minVer, maxVer)
        //------------------------------------------------------------------------
        var qr = qrcodegen.QrCode.encodeSegments(segs, ecl, mix_version, maxVer, mask, boostEcc);
        var qrB = qrcodegen.QrCode.encodeSegments(segsB, ecl, mix_version, maxVer, mask, boostEcc);
        // Draw   output
        //var border = parseInt(getInput("border-input").value, 10);
        var border = 4;

        if (border < 0 || border > 100)
            return;
        if (bitmapOutput) {
            inner_scale = parseInt(getInput("scale-input-inner").value, 10);
            if (scale <= 0 || scale > 30)
                return;
            qr.drawCanvas(scale, border, canvas);
            canvas.style.removeProperty("display");
            qrB.drawCanvas(scale, border, canvas_near);
            canvas_near.style.removeProperty("display");
            qrcodegen.QrCode.drawMixCanvas(scale, border, canvas_mix, qr, qrB, inner_scale)
            canvas_mix.style.removeProperty("display");
        }
        else {
            var code = qr.toSvgString(border);
            var viewBox = / viewBox="([^"]*)"/.exec(code)[1];
            var pathD = / d="([^"]*)"/.exec(code)[1];
            svg[0].setAttribute("viewBox", viewBox);
            svg[0].querySelector("path").setAttribute("d", pathD);
            svg[0].style.removeProperty("display");
            svgXml.value = qr.toSvgString(border);
        }
        // Returns a string to describe the given list of segments.
        function describeSegments(segs) {
            if (segs.length == 0)
                return "none";
            else if (segs.length == 1) {
                var mode = segs[0].mode;
                var Mode = qrcodegen.QrSegment.Mode;
                if (mode == Mode.NUMERIC)
                    return "numeric";
                if (mode == Mode.ALPHANUMERIC)
                    return "alphanumeric";
                if (mode == Mode.BYTE)
                    return "byte";
                if (mode == Mode.KANJI)
                    return "kanji";
                return "unknown";
            }
            else
                return "multiple";
        }
        // Returns the number of Unicode code points in the given UTF-16 string.
        function countUnicodeChars(str) {
            var result = 0;
            for (var i = 0; i < str.length; i++, result++) {
                var c = str.charCodeAt(i);
                if (c < 0xD800 || c >= 0xE000)
                    continue;
                else if (0xD800 <= c && c < 0xDC00 && i + 1 < str.length) { // High surrogate
                    i++;
                    var d = str.charCodeAt(i);
                    if (0xDC00 <= d && d < 0xE000) // Low surrogate
                        continue;
                }
                throw "Invalid UTF-16 string";
            }
            return result;
        }
        // Show the QR Code symbol's statistics as a string
        getElem("statistics-output-far").textContent = "QR Code version = " + qr.version + ", " +
            ("mask pattern = " + qr.mask + ", ") +
            ("character count = " + countUnicodeChars(text) + ",\n") +
            ("encoding mode = " + describeSegments(segs) + ", ") +
            ("error correction = level " + "LMQH".charAt(qr.errorCorrectionLevel.ordinal) + ", ") +
            ("data bits = " + qrcodegen.QrSegment.getTotalBits(segs, qr.version) + ".");
        getElem("statistics-output-near").textContent = "QR Code version = " + qrB.version + ", " +
            ("mask pattern = " + qrB.mask + ", ") +
            ("character count = " + countUnicodeChars(textB) + ",\n") +
            ("encoding mode = " + describeSegments(segsB) + ", ") +
            ("error correction = level " + "LMQH".charAt(qrB.errorCorrectionLevel.ordinal) + ", ") +
            ("data bits = " + qrcodegen.QrSegment.getTotalBits(segsB, qrB.version) + ".");
        //show the module bit
        $("#bit_Far").empty();
        $("#bit_Near").empty();
        for (var y = 0; y < qr.size; y++) {
            for (var x = 0; x < qr.size; x++) {
                qr.getModule(x, y) ? $("#bit_Far").append("1") : $("#bit_Far").append("0");//my modified
                qrB.getModule(x, y) ? $("#bit_Near").append("1") : $("#bit_Near").append("0");//my modified            
            }
            $("#bit_Far").append("\n");
            $("#bit_Near").append("\n");
        }
    }
    function handleVersionMinMax(which) {
        //var minElem = getInput("version-min-input");
        //var maxElem = getInput("version-max-input");
        //var minVal = parseInt(minElem.value, 10);
        //var maxVal = parseInt(maxElem.value, 10);
        var minVal = 1;
        var maxVal = 40;
        minVal = Math.max(Math.min(minVal, qrcodegen.QrCode.MAX_VERSION), qrcodegen.QrCode.MIN_VERSION);
        maxVal = Math.max(Math.min(maxVal, qrcodegen.QrCode.MAX_VERSION), qrcodegen.QrCode.MIN_VERSION);
        if (which == "min" && minVal > maxVal)
            maxVal = minVal;
        else if (which == "max" && maxVal < minVal)
            minVal = maxVal;
        //minElem.value = minVal.toString();
        //maxElem.value = maxVal.toString();
        redrawQrCode();
    }
    app.handleVersionMinMax = handleVersionMinMax;
    function getElem(id) {
        var result = document.getElementById(id);
        if (result instanceof HTMLElement)
            return result;
        throw "Assertion error";
    }
    function getInput(id) {
        var result = getElem(id);
        if (result instanceof HTMLInputElement)
            return result;
        throw "Assertion error";
    }
    initialize();
})(app || (app = {}));
