# MineOS Mob Renderer Lab

Ba prototype độc lập:
- Version A: BoxGeometry + UV riêng từng mặt.
- Version B: BufferGeometry tự dựng.
- Version C: module có pivot cho đầu/tay/chân.

Mở `functionality/mob-renderer-lab.html` bằng Live Server.

## Texture finding
Texture trong project là PNG 64x64 nhưng vùng pixel có alpha khác 0 chỉ nằm trong phần y=0..31. Đây là atlas Zombie kiểu legacy 64x32 được lưu trong canvas 64x64; vùng y=32..63 trong suốt. Vì vậy không được gán UV tay/chân trái vào y=48..63. Cả hai tay và cả hai chân dùng vùng atlas tương ứng của layout legacy; phân biệt trái/phải bằng vị trí hình học, không phải lấy UV ở nửa dưới ảnh.
