function findMin(numbers) {
  if (!Array.isArray(numbers)) {
    throw new TypeError('배열을 입력해야 합니다.');
  }
  if (numbers.length === 0) {
    throw new Error('빈 배열에서는 최소값을 찾을 수 없습니다.');
  }
  let min = numbers[0];
  for (let i = 1; i < numbers.length; i++) {
    if (typeof numbers[i] !== 'number') {
      throw new TypeError('모든 요소는 숫자여야 합니다.');
    }
    if (numbers[i] < min) {
      min = numbers[i];
    }
  }
  return min;
}

// 사용 예시
 console.log(findMin([3, 1, -5, 10])); // -5
 console.log(findMin([1, 2, 3, 4, 5])); // 1
 console.log(findMin([-10, -20, -30, -40, -50])); // -50
 console.log(findMin([10, 20, 30, 40, 50])); // 10