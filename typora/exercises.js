const library = {
  Python: ['py',
    ['斐波那契数列', `def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a`],
    ['字符计数', `def count(text):
    freq = {}
    for ch in text:
        freq[ch] = freq.get(ch, 0) + 1
    return freq`],
    ['数组去重', `def unique(items):
    seen = set()
    for item in items:
        if item not in seen:
            seen.add(item)
            yield item`],
    ['两数之和', `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return seen[target - n], i
        seen[n] = i`],
    ['镜像字符串', `def mirror(text):
    s = text.strip().lower()
    return s == s[::-1]`]],
  'C++': ['cpp',
    ['欧几里得算法', `int gcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}`],
    ['累加元素', `long sum(const int* a, int n) {
    long s = 0;
    for (int i = 0; i < n; i++)
        s += a[i];
    return s;
}`],
    ['交换变量', `void swap(int& a, int& b) {
    int t = a;
    a = b;
    b = t;
}`],
    ['二分求下界', `int lower(int* a, int n, int x) {
    int l = 0, r = n;
    while (l < r) {
        int m = l + (r - l) / 2;
        if (a[m] < x) l = m + 1;
        else r = m;
    }
    return l;
}`],
    ['平方函数', `template <typename T>
T square(T x) {
    return x * x;
}`]],
  Java: ['java',
    ['数位和', `static int digits(int n) {
    int sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    return sum;
}`],
    ['判断奇数', `public boolean odd(int n) {
    return (n & 1) != 0;
}`],
    ['数组中的最大值', `static int max(int[] a) {
    int best = a[0];
    for (int n : a)
        best = Math.max(n, best);
    return best;
}`],
    ['字符串拼接', `String greet(String name) {
    return "Hello, " + name + "!";
}`],
    ['计数器', `class Counter {
    private int value;
    int next() {
        return ++value;
    }
}`]],
  Rust: ['rs',
    ['区间求和', `fn sum(n: u32) -> u32 {
    let mut total = 0;
    for i in 1..=n {
        total += i;
    }
    total
}`],
    ['所有权与借用', `fn first(s: &str) -> Option<char> {
    s.chars().next()
}`],
    ['元组交换', `fn flip(pair: (i32, i32))
    -> (i32, i32) {
    let (x, y) = pair;
    (y, x)
}`],
    ['布尔判断', `fn even(n: i32) -> bool {
    n % 2 == 0
}`],
    ['查找最小值', `fn min(a: &[i32]) -> Option<i32> {
    a.iter().copied().min()
}`]],
  JavaScript: ['js',
    ['数组映射', `function squares(nums) {
  return nums.map(n => n * n);
}`],
    ['字符串反转', `const reverse = str => {
  return [...str].reverse().join('');
};`],
    ['延迟执行', `function delay(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}`],
    ['过滤奇数', `const odd = numbers =>
  numbers.filter(n => n % 2 !== 0);`],
    ['对象解构', `const point = { x: 5, y: 8 };
const { x, y } = point;
const size = Math.hypot(x, y);`]],
  Go: ['go',
    ['切片求和', `func sum(nums []int) int {
    total := 0
    for _, n := range nums {
        total += n
    }
    return total
}`],
    ['多返回值', `func swap(x, y string) (string, string) {
    return y, x
}`],
    ['通道与循环', `func send(out chan<- int) {
    defer close(out)
    for i := 0; i < 3; i++ {
        out <- i
    }
}`],
    ['新建映射', `func scores() map[string]int {
    return map[string]int{"A": 1}
}`],
    ['定义结构体', `type Point struct {
    X float64
    Y float64
}`]]
};
