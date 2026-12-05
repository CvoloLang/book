target triple = "x86_64-unknown-linux-gnu"

define i32 @swap(i32 %value) {
  %result = call i32 asm "bswap $0", "=r,0"(i32 %value)
  ret i32 %result
}

define i32 @rotate(i32 %value) {
  %result = call i32 asm "roll $$8, $0", "=r,0,~{cc}"(i32 %value)
  ret i32 %result
}

define i32 @main() {
  %a = call i32 @swap(i32 305419896)
  %b = call i32 @rotate(i32 287454020)
  %aok = icmp eq i32 %a, 2018915346
  %bok = icmp eq i32 %b, 573785105
  %ok = and i1 %aok, %bok
  %code = select i1 %ok, i32 0, i32 1
  ret i32 %code
}
