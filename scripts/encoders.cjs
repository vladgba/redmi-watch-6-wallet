exports.encodeLinear = function (output, value, options) {
    return require('jsbarcode')(output, value, options);
};

exports.drawPdf = function (content, target) {
    require('pdf417-generator').PDF417.draw(content, target, 2, -1, 1, '#000000');
};

exports.encodeMatrix = function (content) {
    return require('datamatrix-svg-ts').encodeToMatrix(content, {
        encoding: 'utf-8',
        eci: /[^\x00-\x7f]/.test(content)
    });
};
