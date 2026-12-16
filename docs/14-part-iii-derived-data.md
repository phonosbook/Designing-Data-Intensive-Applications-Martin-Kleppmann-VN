---
title: "PART III Derived Data"
---

# PART III Derived Data

Trong Phần I và II của cuốn sách này, chúng tôi đã tập hợp lại từ đầu tất cả những cân nhắc chính liên quan đến cơ sở dữ liệu phân tán, từ cách bố trí dữ liệu trên đĩa cho đến các giới hạn của tính nhất quán phân tán khi có lỗi.  Tuy nhiên, cuộc thảo luận này cho rằng chỉ có một cơ sở dữ liệu trong ứng dụng.

Trong thực tế, hệ thống dữ liệu thường phức tạp hơn. Trong một ứng dụng lớn, bạn thường cần có khả năng truy cập và xử lý dữ liệu theo nhiều cách khác nhau và không có cơ sở dữ liệu nào có thể đáp ứng đồng thời tất cả các nhu cầu khác nhau đó. Do đó, các ứng dụng thường sử dụng kết hợp nhiều kho dữ liệu, chỉ mục, bộ nhớ đệm, hệ thống phân tích, v.v. khác nhau và triển khai các cơ chế để di chuyển dữ liệu từ kho này sang kho khác. Trong phần cuối cùng của cuốn sách này, chúng ta sẽ xem xét các vấn đề xung quanh việc tích hợp nhiều hệ thống dữ liệu khác nhau, có thể với các mô hình dữ liệu khác nhau và được tối ưu hóa cho các kiểu truy cập khác nhau, vào một kiến trúc ứng dụng mạch lạc. Khía cạnh xây dựng hệ thống này thường bị các nhà cung cấp bỏ qua vì cho rằng sản phẩm của họ có thể đáp ứng mọi nhu cầu của bạn. Trong thực tế, việc tích hợp các hệ thống khác nhau là một trong những điều quan trọng nhất cần được thực hiện trong một ứng dụng không tầm thường.

### Hệ thống ghi chép và dữ liệu có nguồn gốc

Ở mức độ cao hơn, các hệ thống lưu trữ và xử lý dữ liệu có thể được nhóm thành hai loại chính:

*Hệ thống hồ sơ* Một hệ thống hồ sơ, còn được gọi là *nguồn sự thật*, lưu giữ phiên bản chính thức của dữ liệu của bạn. Khi có dữ liệu mới, ví dụ như dữ liệu đầu vào của người dùng, dữ liệu đó sẽ được ghi đầu tiên ở đây. Mỗi sự kiện được biểu diễn chính xác một lần (sự biểu diễn thường được *chuẩn hóa*). Nếu có bất kỳ sự khác biệt nào giữa hệ thống khác và hệ thống hồ sơ thì giá trị trong hệ thống hồ sơ (theo định nghĩa) là giá trị chính xác.

*Hệ thống dữ liệu phái sinh* Dữ liệu trong hệ thống dẫn xuất là kết quả của việc lấy một số dữ liệu hiện có từ hệ thống khác và chuyển đổi hoặc xử lý nó theo một cách nào đó. Nếu bạn mất dữ liệu dẫn xuất, bạn có thể tạo lại dữ liệu đó từ nguồn ban đầu. Một ví dụ cổ điển là bộ đệm: dữ liệu có thể được cung cấp từ bộ đệm nếu có, nhưng nếu bộ đệm không chứa những gì bạn cần, bạn có thể quay lại cơ sở dữ liệu cơ bản. Các giá trị, chỉ mục và chế độ xem cụ thể hóa không được chuẩn hóa cũng thuộc loại này. Trong các hệ thống đề xuất, dữ liệu tóm tắt mang tính dự đoán thường được lấy từ nhật ký sử dụng. Về mặt kỹ thuật, dữ liệu phái sinh là *dư thừa*, theo nghĩa là nó sao chép thông tin hiện có. Tuy nhiên, điều này thường rất cần thiết để có được hiệu suất tốt trên các truy vấn đọc. Nó thường được *không chuẩn hóa*. Bạn có thể lấy một số tập dữ liệu khác nhau từ một nguồn duy nhất, cho phép bạn xem dữ liệu từ các “quan điểm” khác nhau.

Không phải tất cả các hệ thống đều phân biệt rõ ràng giữa hệ thống bản ghi và dữ liệu phái sinh trong kiến trúc của chúng, nhưng đó là một sự phân biệt rất hữu ích vì nó làm rõ luồng dữ liệu trong hệ thống của bạn: nó làm rõ phần nào của hệ thống có đầu vào nào và đầu ra nào cũng như cách chúng phụ thuộc lẫn nhau.

Hầu hết các cơ sở dữ liệu, công cụ lưu trữ và ngôn ngữ truy vấn vốn không phải là một hệ thống bản ghi hoặc một hệ thống phái sinh. Cơ sở dữ liệu chỉ là một công cụ: việc sử dụng nó như thế nào là tùy thuộc vào bạn. Sự khác biệt giữa hệ thống bản ghi và hệ thống dữ liệu dẫn xuất không phụ thuộc vào công cụ mà phụ thuộc vào cách bạn sử dụng nó trong ứng dụng của mình. Bằng cách xác định rõ ràng dữ liệu nào được lấy từ dữ liệu nào khác, bạn có thể mang lại sự rõ ràng cho kiến trúc hệ thống vốn vốn dĩ rất khó hiểu.  Điểm này sẽ là chủ đề xuyên suốt phần này của cuốn sách.

### Tổng quan về các chương

Chúng ta sẽ bắt đầu trong Chương 10 bằng cách kiểm tra các hệ thống luồng dữ liệu theo định hướng hàng loạt như MapReduce và xem chúng cung cấp cho chúng ta những công cụ và nguyên tắc tốt như thế nào để xây dựng các hệ thống dữ liệu quy mô lớn.  Trong Chương 11, chúng ta sẽ lấy những ý tưởng đó và áp dụng chúng vào các luồng dữ liệu, điều này cho phép chúng ta thực hiện những việc tương tự với độ trễ thấp hơn. Chương 12 kết thúc cuốn sách bằng cách khám phá những ý tưởng về cách chúng ta có thể sử dụng những công cụ này để xây dựng các ứng dụng đáng tin cậy, có thể mở rộng và bảo trì trong tương lai.

![Hình](/img/p410-92.jpg)

