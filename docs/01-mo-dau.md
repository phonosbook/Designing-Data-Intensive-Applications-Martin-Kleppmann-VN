---
title: "Mở đầu"
---

```
Designing
Data-Intensive
Applications
```

![Hình](/img/p001-1.jpg)

![Hình](/img/p001-2.jpg)

NHỮNG Ý TƯỞNG LỚN ĐẰNG SAU CÁC HỆ THỐNG ĐÁNG TIN CẬY, CÓ THỂ MỞ RỘNG VÀ CÓ THỂ BẢO TRÌ

Martin Kleppmann

![Hình](/img/p002-3.jpg)

## Thiết kế các ứng dụng sử dụng nhiều dữ liệu Những ý tưởng lớn đằng sau các hệ thống đáng tin cậy, có thể mở rộng và bảo trì được

## Martin Kleppmann

Boston Farnham Sebastopol Tokyo Beijing Boston Farnham Sebastopol Tokyo Beijing

**Thiết kế các ứng dụng sử dụng nhiều dữ liệu** bởi Martin Kleppmann

Bản quyền © 2017 Martin Kleppmann. Mọi quyền được bảo lưu.

Được in tại Hoa Kỳ.

Được xuất bản bởi O'Reilly Media, Inc., 1005 Gravenstein Highway North, Sebastopol, CA 95472.

Bạn có thể mua sách của O'Reilly để sử dụng cho mục đích giáo dục, kinh doanh hoặc quảng cáo bán hàng. Phiên bản trực tuyến cũng có sẵn cho hầu hết các tựa sách (*http://oreilly.com/safari*). Để biết thêm thông tin, hãy liên hệ với bộ phận bán hàng công ty/tổ chức của chúng tôi: 800-998-9938 hoặc *corporate@oreilly.com*.

**Biên tập viên:** Ann Spencer và Marie Beaugureau **Người lập chỉ mục:** Ellen Troutman-Zaig **Biên tập sản xuất:** Kristen Brown **Nhà thiết kế nội thất:** David Futato **Người biên tập:** Rachel Head **Người thiết kế bìa:** Karen Montgomery **Người hiệu đính:** Amanda Kersey **Người minh họa:** Rebecca Demest

Tháng 3 năm 2017: Ấn bản đầu tiên

**Lịch sử sửa đổi cho lần xuất bản đầu tiên** 01-03-2017: Phát hành lần đầu

Xem *http://oreilly.com/catalog/errata.csp?isbn=9781449373320* để biết chi tiết phát hành.

Logo O'Reilly là nhãn hiệu đã đăng ký của O'Reilly Media, Inc. *Thiết kế ứng dụng sử dụng nhiều dữ liệu*, ảnh bìa và trang phục thương mại liên quan là nhãn hiệu của O'Reilly Media, Inc.

Mặc dù nhà xuất bản và tác giả đã nỗ lực hết sức để đảm bảo rằng thông tin và hướng dẫn trong tác phẩm này là chính xác, nhà xuất bản và tác giả từ chối mọi trách nhiệm về sai sót hoặc thiếu sót, bao gồm nhưng không giới hạn trách nhiệm về những thiệt hại do việc sử dụng hoặc phụ thuộc vào tác phẩm này. Bạn phải tự chịu rủi ro khi sử dụng thông tin và hướng dẫn trong tác phẩm này. Nếu bất kỳ mẫu mã hoặc công nghệ nào khác mà tác phẩm này chứa hoặc mô tả đều phải tuân theo giấy phép nguồn mở hoặc quyền sở hữu trí tuệ của người khác thì bạn có trách nhiệm đảm bảo rằng việc sử dụng chúng tuân thủ các giấy phép và/hoặc quyền đó.

978-1-449-37332-0 \[LSI\]

*Công nghệ là một nguồn lực mạnh mẽ trong xã hội chúng ta. Dữ liệu, phần mềm và thông tin liên lạc* *có thể được sử dụng cho mục đích xấu: cố thủ các cơ cấu quyền lực không công bằng, làm suy yếu* *nhân quyền và bảo vệ các lợi ích được đảm bảo. Nhưng chúng cũng có thể được sử dụng cho mục đích* *tốt: giúp tiếng nói của những người ít được đại diện được lắng nghe, tạo cơ hội cho mọi người và* *ngăn chặn thảm họa. Cuốn sách này được dành tặng cho tất cả những người làm việc hướng tới điều* *tốt đẹp.*

*Computing is pop culture. \[…\] Pop culture holds a disdain for history. Pop culture is all* *about identity and feeling like you’re participating. It has nothing to do with cooperation,* *the past or the future—it’s living in the present. I think the same is true of most people who* *write code for money. They have no idea where \[their culture came from\].*

—Alan Kay, in interview with *Dr Dobb’s Journal* (2012)

