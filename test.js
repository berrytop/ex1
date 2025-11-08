function findMin(numbers) {
if (!Array.isArray(numbers)) {
throw new TypeError('findMin expects an array of numbers');
}
if (numbers.length === 0) {
throw new Error('Cannot find minimum of an empty array');
}
let min = Infinity;
for (const value of numbers) {
const num = Number(value);
if (Number.isNaN(num)) {
throw new TypeError('All elements must be numbers');
}
if (num < min) {
min = num;
}
}
return min;
}

// Example usage
// console.log(findMin([3, 1, -5, 10])); // -5

// Export for Node/CommonJS if needed
// 이 코드는 findMin 함수를 Node.js 환경에서 사용할 수 있도록 내보내는(export) 역할을 합니다.
// 즉, 다른 파일에서 require로 불러올 수 있게 해줍니다.
if (typeof module !== 'undefined') {
  module.exports = { findMin };
}
console.log(findMin([3, 1, -5, 10])); // -5
console.log(findMin([1, 2, 3, 4, 5])); // 1
console.log(findMin([-10, -20, -30, -40, -50])); // -50
console.log(findMin([10, 20, 30, 40, 50])); // 10

