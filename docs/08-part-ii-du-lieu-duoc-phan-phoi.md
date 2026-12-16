---
title: "PART II — Dữ liệu được phân phối"
---

# PART II — Dữ liệu được phân phối

*Để công nghệ thành công, thực tế phải được ưu tiên hơn quan hệ công chúng, vì thiên* *nhiên không thể bị đánh lừa.*

—Richard Feynman, *Báo cáo của Ủy ban Rogers* (1986)

Trong Phần I của cuốn sách này, chúng tôi đã thảo luận về các khía cạnh của hệ thống dữ liệu được áp dụng khi dữ liệu được lưu trữ trên một máy. Bây giờ, trong Phần II, chúng ta tiến lên một cấp độ cao hơn và hỏi: điều gì sẽ xảy ra nếu nhiều máy tham gia vào việc lưu trữ và truy xuất dữ liệu? Có nhiều lý do khác nhau khiến bạn muốn phân phối cơ sở dữ liệu trên nhiều máy:

*Khả năng mở rộng* Nếu khối lượng dữ liệu, tải đọc hoặc tải ghi của bạn lớn hơn mức mà một máy có thể xử lý, thì bạn có thể có khả năng dàn trải tải trên nhiều máy.

*Khả năng chịu lỗi/tính sẵn sàng cao* Nếu ứng dụng của bạn cần tiếp tục hoạt động ngay cả khi một máy (hoặc một số máy, mạng hoặc toàn bộ trung tâm dữ liệu) ngừng hoạt động, bạn có thể sử dụng nhiều máy để dự phòng. Khi một người thất bại, người khác có thể thay thế.

*Độ trễ* Nếu bạn có người dùng trên khắp thế giới, bạn có thể muốn có máy chủ ở nhiều địa điểm khác nhau trên toàn thế giới để mỗi người dùng có thể được phục vụ từ một trung tâm dữ liệu gần họ về mặt địa lý. Điều đó tránh cho người dùng phải đợi các gói mạng truyền đi nửa vòng trái đất.

### Mở rộng tới mức tải cao hơn

Nếu tất cả những gì bạn cần là mở rộng quy mô lên tải cao hơn, cách tiếp cận đơn giản nhất là mua một máy mạnh hơn (đôi khi được gọi là  *chia tỷ lệ theo chiều dọc* hoặc  *tăng tỷ lệ*).  Nhiều CPU, nhiều chip RAM và nhiều ổ đĩa có thể được nối với nhau trong một hệ điều hành và kết nối nhanh cho phép bất kỳ CPU nào truy cập vào bất kỳ phần nào của bộ nhớ hoặc ổ đĩa. Trong loại  *kiến trúc bộ nhớ dùng chung* này, tất cả các thành phần có thể được xử lý như một máy duy nhất \[1\].i Vấn đề với cách tiếp cận bộ nhớ dùng chung là chi phí tăng nhanh hơn so với tuyến tính: một máy có số CPU gấp đôi, RAM gấp đôi và dung lượng ổ đĩa gấp đôi so với máy khác thường có giá cao hơn gấp đôi đáng kể.  Và do tắc nghẽn, một chiếc máy có kích thước gấp đôi không nhất thiết phải xử lý tải gấp đôi.

Kiến trúc bộ nhớ dùng chung có thể có khả năng chịu lỗi hạn chế—các máy cao cấp có các thành phần có thể tráo đổi nóng (bạn có thể thay thế đĩa, mô-đun bộ nhớ và thậm chí cả CPU mà không cần tắt máy)—nhưng nó chắc chắn bị giới hạn ở một vị trí địa lý duy nhất.

Một cách tiếp cận khác là  *kiến trúc đĩa chia sẻ*, sử dụng một số máy có CPU và RAM độc lập, nhưng lưu trữ dữ liệu trên một mảng đĩa được chia sẻ giữa các máy, được kết nối qua mạng nhanh.ii Kiến trúc này được sử dụng cho một số khối lượng công việc lưu trữ dữ liệu, nhưng sự tranh chấp và chi phí khóa sẽ hạn chế khả năng mở rộng của phương pháp tiếp cận đĩa chia sẻ \[2\].

## Cấu trúc không chia sẻ

Ngược lại,  *kiến trúc không chia sẻ gì* \[3\] (đôi khi được gọi là  *chia tỷ lệ theo chiều* *ngang* hoặc *chia tỷ lệ*) đã trở nên rất phổ biến. Theo cách tiếp cận này, mỗi máy hoặc máy ảo chạy phần mềm cơ sở dữ liệu được gọi là một nút .  Mỗi nút sử dụng CPU, RAM và ổ đĩa một cách độc lập. Mọi sự phối hợp giữa các nút đều được thực hiện ở cấp độ phần mềm, sử dụng mạng thông thường.

Hệ thống không dùng chung không yêu cầu phần cứng đặc biệt nên bạn có thể sử dụng bất kỳ máy nào có tỷ lệ giá/hiệu năng tốt nhất. Bạn có khả năng có thể phân phối dữ liệu trên nhiều vùng địa lý và do đó giảm độ trễ cho người dùng và có khả năng tồn tại khi mất toàn bộ trung tâm dữ liệu. Với việc triển khai đám mây ảo

i. In a large machine, although any CPU can access any part of memory, some banks of memory are closer to one CPU than to others (this is called *nonuniform memory access*, or NUMA \[1\]). To make efficient use of this architecture, the processing needs to be broken down so that each CPU mostly accesses memory that is nearby—which means that partitioning is still required, even when ostensibly running on one machine.

ii. *Network Attached Storage* (NAS) or *Storage Area Network* (SAN).

máy móc, bạn không cần phải vận hành ở quy mô Google: ngay cả đối với các công ty nhỏ, kiến trúc phân tán đa khu vực hiện đã khả thi.

Trong phần này của cuốn sách, chúng tôi tập trung vào các kiến trúc không chia sẻ—không phải vì chúng nhất thiết là lựa chọn tốt nhất cho mọi trường hợp sử dụng, mà đúng hơn là vì chúng yêu cầu bạn, nhà phát triển ứng dụng, phải hết sức thận trọng.  Nếu dữ liệu của bạn được phân phối trên nhiều nút, bạn cần lưu ý đến các ràng buộc và sự đánh đổi xảy ra trong một hệ thống phân tán như vậy—cơ sở dữ liệu không thể che giấu những điều này khỏi bạn một cách kỳ diệu. Mặc dù kiến trúc không chia sẻ phân tán có nhiều ưu điểm nhưng nó thường gây thêm độ phức tạp cho các ứng dụng và đôi khi hạn chế tính biểu cảm của các mô hình dữ liệu mà bạn có thể sử dụng. Trong một số trường hợp, một chương trình đơn luồng đơn giản có thể hoạt động tốt hơn đáng kể so với một cụm có hơn 100 lõi CPU \[4\]. Mặt khác, các hệ thống không chia sẻ có thể rất mạnh mẽ. Một số chương tiếp theo sẽ đi sâu vào chi tiết về các vấn đề phát sinh khi dữ liệu được phân phối.

## Sao chép và phân vùng

Có hai cách phổ biến để phân phối dữ liệu trên nhiều nút:

*Sao chép* Giữ một bản sao của cùng một dữ liệu trên nhiều nút khác nhau, có thể ở các vị trí khác nhau.  Bản sao cung cấp tính dự phòng: nếu một số nút không có sẵn, dữ liệu vẫn có thể được cung cấp từ các nút còn lại. Việc sao chép cũng có thể giúp cải thiện hiệu suất. Chúng ta thảo luận về việc nhân rộng trong Chương 5.

*Phân vùng* Chia cơ sở dữ liệu lớn thành các tập hợp con nhỏ hơn gọi là *phân vùng* để có thể gán các phân vùng khác nhau cho các nút khác nhau (còn được gọi là *sharding*). Chúng ta thảo luận về việc phân vùng trong Chương 6.

Đây là những cơ chế riêng biệt nhưng chúng thường đi đôi với nhau, như minh họa trong Hình II-1.

![Hình](/img/p170-38.jpg)

*Hình II-1. Cơ sở dữ liệu được chia thành hai phân vùng, với hai bản sao cho mỗi phân vùng.*

Với sự hiểu biết về những khái niệm đó, chúng ta có thể thảo luận về những sự đánh đổi khó khăn mà bạn cần thực hiện trong một hệ thống phân tán. Chúng ta sẽ thảo luận về *giao dịch* trong Chương 7 vì điều đó sẽ giúp bạn hiểu tất cả những điều có thể xảy ra sai sót trong hệ thống dữ liệu và những gì bạn có thể làm với chúng. Chúng ta sẽ kết thúc phần này của cuốn sách bằng cách thảo luận về những hạn chế cơ bản của hệ thống phân tán trong Chương 8 và 9. Sau đó, trong Phần III của cuốn sách này, chúng ta sẽ thảo luận về cách bạn có thể lấy một số kho dữ liệu (có khả năng phân tán) và tích hợp chúng vào một hệ thống lớn hơn, đáp ứng nhu cầu của một ứng dụng phức tạp. Nhưng trước tiên, hãy nói về dữ liệu phân tán.

### References

\[1\] Ulrich Drepper: “Mọi lập trình viên nên biết gì về bộ nhớ,” *akka-dia.org*, ngày 21 tháng 11 năm 2007.

\[2\] Ben Stopford: “Không chia sẻ gì so với Kiến trúc đĩa chia sẻ: Một góc nhìn độc lập,” *benstopford.com*, ngày 24 tháng 11 năm 2009.

\[3\] Michael Stonebraker: “Trường hợp không chia sẻ gì,” *Bản tin kỹ thuật cơ sở dữ* *liệu IEEE*, tập 9, số 1, trang 4–9, tháng 3 năm 1986.

\[4\] Frank McSherry, Michael Isard và Derek G. Murray: “Khả năng mở rộng! Nhưng với CHI PHÍ bao nhiêu?” tại  *Hội thảo USENIX lần thứ 15 về các chủ đề nóng trong* *hệ điều hành* (HotOS), tháng 5 năm 2015.

![Hình](/img/p172-39.jpg)

