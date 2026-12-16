---
title: "CHAPTER 1 — Ứng dụng đáng tin cậy, có thể mở rộng và bảo trì"
---

# CHAPTER 1 — Ứng dụng đáng tin cậy, có thể mở rộng và bảo trì

*Internet được phát triển tốt đến mức hầu hết mọi người nghĩ về nó như một nguồn tài* *nguyên thiên nhiên như Thái Bình Dương, chứ không phải là thứ do con người tạo ra.* *Lần cuối cùng một công nghệ có quy mô như vậy lại không có lỗi là khi nào?*

—Alan Kay, trong cuộc phỏng vấn với *Tạp chí của Tiến sĩ Dobb* (2012)

Nhiều ứng dụng ngày nay  *sử dụng nhiều dữ liệu*, trái ngược với  *sử dụng nhiều tính* *toán*.  Sức mạnh CPU thô hiếm khi là yếu tố hạn chế đối với các ứng dụng này—các vấn đề lớn hơn thường là lượng dữ liệu, độ phức tạp của dữ liệu và tốc độ thay đổi của dữ liệu.

Một ứng dụng sử dụng nhiều dữ liệu thường được xây dựng từ các khối xây dựng tiêu chuẩn cung cấp chức năng thường được yêu cầu. Ví dụ: nhiều ứng dụng cần:

- Lưu trữ dữ liệu để họ hoặc ứng dụng khác có thể tìm lại sau (*cơ sở dữ liệu*)
- Ghi nhớ kết quả của một thao tác tốn kém, để tăng tốc độ đọc (*bộ nhớ đệm*)
- Cho phép người dùng tìm kiếm dữ liệu theo từ khóa hoặc lọc dữ liệu theo nhiều cách khác nhau (*chỉ mục tìm kiếm*)
- Gửi tin nhắn đến một quy trình khác, được xử lý không đồng bộ (*xử lý luồng*)
- Định kỳ xử lý một lượng lớn dữ liệu tích lũy (*xử lý hàng loạt*)

Nếu điều đó nghe có vẻ hiển nhiên đến đau đớn thì đó chỉ là vì *các hệ thống dữ liệu* này là một sự trừu tượng hóa thành công: chúng ta sử dụng chúng mọi lúc mà không cần suy nghĩ quá nhiều. Khi xây dựng một ứng dụng, hầu hết các kỹ sư sẽ không mơ tới việc viết một công cụ lưu trữ dữ liệu mới từ đầu, bởi vì cơ sở dữ liệu là một công cụ hoàn toàn tốt cho công việc.

Nhưng thực tế không đơn giản như vậy. Có nhiều hệ thống cơ sở dữ liệu với những đặc điểm khác nhau, bởi vì các ứng dụng khác nhau có những yêu cầu khác nhau.  Có nhiều cách tiếp cận khác nhau đối với bộ nhớ đệm, một số cách xây dựng chỉ mục tìm kiếm, v.v. Khi xây dựng một ứng dụng, chúng ta vẫn cần tìm ra công cụ nào và cách tiếp cận nào phù hợp nhất cho nhiệm vụ hiện tại.  Và có thể khó kết hợp các công cụ khi bạn cần làm điều gì đó mà một công cụ duy nhất không thể làm được một mình. Cuốn sách này là một hành trình tìm hiểu cả các nguyên tắc và tính thực tiễn của hệ thống dữ liệu cũng như cách bạn có thể sử dụng chúng để xây dựng các ứng dụng sử dụng nhiều dữ liệu. Chúng ta sẽ khám phá những điểm chung của các công cụ khác nhau, điểm khác biệt của chúng và cách chúng đạt được các đặc tính của mình.

Trong chương này, chúng ta sẽ bắt đầu bằng việc khám phá những nguyên tắc cơ bản mà chúng ta đang cố gắng đạt được: hệ thống dữ liệu đáng tin cậy, có thể mở rộng và có thể bảo trì.  Chúng ta sẽ làm rõ ý nghĩa của những điều đó, phác thảo một số cách suy nghĩ về chúng và xem xét những điều cơ bản mà chúng ta sẽ cần cho các chương sau.  Trong các chương tiếp theo, chúng ta sẽ tiếp tục từng lớp một, xem xét các quyết định thiết kế khác nhau cần được xem xét khi làm việc trên một ứng dụng sử dụng nhiều dữ liệu. **Suy nghĩ về hệ thống dữ liệu** Chúng tôi thường coi cơ sở dữ liệu, hàng đợi, bộ đệm, v.v. là những loại công cụ rất khác nhau. Mặc dù cơ sở dữ liệu và hàng đợi tin nhắn có một số điểm tương đồng bề ngoài—cả hai đều lưu trữ dữ liệu trong một thời gian—nhưng chúng có các kiểu truy cập rất khác nhau, nghĩa là các đặc tính hiệu suất khác nhau và do đó cách triển khai cũng rất khác nhau. Vậy tại sao chúng ta nên gộp tất cả chúng lại với nhau dưới một thuật ngữ chung như *hệ thống dữ liệu*?

Nhiều công cụ mới để lưu trữ và xử lý dữ liệu đã xuất hiện trong những năm gần đây. Chúng được tối ưu hóa cho nhiều trường hợp sử dụng khác nhau và không còn phù hợp với các danh mục truyền thống nữa \[1\]. Ví dụ: có những kho dữ liệu cũng được sử dụng làm hàng đợi tin nhắn (Redis) và có những hàng đợi tin nhắn được đảm bảo độ bền giống như cơ sở dữ liệu (Apache Kafka). Ranh giới giữa các loại đang trở nên mờ nhạt. Thứ hai, ngày càng có nhiều ứng dụng có những yêu cầu khắt khe hoặc trên phạm vi rộng đến mức một công cụ duy nhất không còn có thể đáp ứng tất cả các nhu cầu xử lý và lưu trữ dữ liệu của nó.  Thay vào đó, công việc được chia thành các nhiệm vụ *có thể* được thực hiện hiệu quả trên một công cụ duy nhất và các công cụ khác nhau đó được kết hợp với nhau bằng mã ứng dụng.

Ví dụ: nếu bạn có lớp bộ nhớ đệm do ứng dụng quản lý (sử dụng Memcached hoặc tương tự) hoặc máy chủ tìm kiếm toàn văn bản (chẳng hạn như Elaticsearch hoặc Solr) tách biệt khỏi cơ sở dữ liệu chính của bạn, thì thông thường, mã ứng dụng có trách nhiệm giữ các bộ nhớ đệm và chỉ mục đó đồng bộ với cơ sở dữ liệu chính. Hình 1-1 cho ta cái nhìn thoáng qua về điều này (chúng ta sẽ đi vào chi tiết trong các chương sau).

![Hình](/img/p027-5.jpg)

*Hình 1-1. Một kiến trúc khả thi cho hệ thống dữ liệu kết hợp nhiều thành* *phần.*

Khi bạn kết hợp một số công cụ để cung cấp dịch vụ, giao diện của dịch vụ hoặc giao diện lập trình ứng dụng (API) thường ẩn các chi tiết triển khai đó khỏi máy khách. Bây giờ về cơ bản bạn đã tạo ra một hệ thống dữ liệu mới, có mục đích đặc biệt từ các thành phần nhỏ hơn, có mục đích chung. Hệ thống dữ liệu tổng hợp của bạn có thể cung cấp một số đảm bảo nhất định: ví dụ: bộ đệm sẽ được vô hiệu hóa hoặc cập nhật chính xác khi ghi để các máy khách bên ngoài thấy được kết quả nhất quán. Bây giờ bạn không chỉ là nhà phát triển ứng dụng mà còn là nhà thiết kế hệ thống dữ liệu.

Nếu bạn đang thiết kế một hệ thống dữ liệu hoặc dịch vụ, sẽ có rất nhiều câu hỏi phức tạp. Làm thế nào để bạn đảm bảo rằng dữ liệu vẫn chính xác và đầy đủ, ngay cả khi có sự cố xảy ra trong nội bộ? Làm thế nào để bạn cung cấp hiệu suất tốt một cách nhất quán cho khách hàng, ngay cả khi các bộ phận trong hệ thống của bạn bị xuống cấp? Bạn mở rộng quy mô như thế nào để xử lý việc tăng tải? Một API tốt cho dịch vụ trông như thế nào? Có nhiều yếu tố có thể ảnh hưởng đến việc thiết kế hệ thống dữ liệu, bao gồm kỹ năng và kinh nghiệm của những người liên quan, sự phụ thuộc của hệ thống kế thừa, quy mô thời gian phân phối, khả năng chịu đựng của tổ chức của bạn đối với các loại rủi ro khác nhau, các ràng buộc về quy định, v.v. Những yếu tố đó phụ thuộc rất nhiều vào tình huống.

**Thinking About Data Systems** **|** **5**

Trong cuốn sách này, chúng tôi tập trung vào ba vấn đề quan trọng trong hầu hết các hệ thống phần mềm:

*Độ tin cậy* Hệ thống phải tiếp tục hoạt động *chính xác* (thực hiện đúng chức năng ở mức hiệu suất mong muốn) ngay cả khi gặp *nghịch cảnh* (lỗi phần cứng hoặc phần mềm và thậm chí cả lỗi của con người). Xem “Độ tin cậy” trên trang 6.

*Khả năng mở rộng* Khi hệ thống *phát triển* (về khối lượng dữ liệu, lưu lượng truy cập hoặc độ phức tạp), cần có những cách hợp lý để xử lý sự tăng trưởng đó. Xem “Khả năng mở rộng” trên trang 10.

*Khả năng bảo trì* Theo thời gian, nhiều người khác nhau sẽ làm việc trên hệ thống (kỹ thuật và vận hành, vừa duy trì hành vi hiện tại vừa điều chỉnh hệ thống cho phù hợp với các trường hợp sử dụng mới) và tất cả họ đều có thể làm việc trên hệ thống *một cách* *hiệu quả*. Xem “Khả năng bảo trì” trên trang 18.

Những từ này thường được sử dụng xung quanh mà không hiểu rõ ý nghĩa của chúng. Vì lợi ích của kỹ thuật chu đáo, chúng ta sẽ dành phần còn lại của chương này để khám phá những cách suy nghĩ về độ tin cậy, khả năng mở rộng và khả năng bảo trì. Sau đó, trong các chương tiếp theo, chúng ta sẽ xem xét các kỹ thuật, kiến trúc và thuật toán khác nhau được sử dụng để đạt được những mục tiêu đó.

## Độ tin cậy

Mọi người đều có ý tưởng trực quan về ý nghĩa của một điều gì đó đáng tin cậy hoặc không đáng tin cậy. Đối với phần mềm, những kỳ vọng điển hình bao gồm:

- Ứng dụng thực hiện chức năng mà người dùng mong đợi.
- Nó có thể chấp nhận việc người dùng mắc lỗi hoặc sử dụng phần mềm theo những cách không mong muốn.
- Hiệu suất của nó đủ tốt cho trường hợp sử dụng được yêu cầu, với khối lượng dữ liệu và tải dự kiến.
- Hệ thống ngăn chặn mọi truy cập và lạm dụng trái phép.

Nếu tất cả những điều đó kết hợp với nhau có nghĩa là “hoạt động chính xác” thì chúng ta có thể hiểu *độ tin cậy* đại khái là “tiếp tục hoạt động chính xác, ngay cả khi có sự cố xảy ra”.

Những điều có thể xảy ra sai sót được gọi là *lỗi* và các hệ thống dự đoán lỗi và có thể đối phó với chúng được gọi là *có khả năng chịu lỗi* hoặc *có khả năng phục hồi*. Thuật ngữ trước hơi gây hiểu lầm: nó gợi ý rằng chúng ta có thể tạo ra một hệ thống có khả năng chấp nhận mọi loại lỗi có thể xảy ra, điều này trên thực tế là không khả thi. Nếu toàn bộ hành tinh Trái đất (và tất cả các máy chủ trên đó) bị lỗ đen nuốt chửng, khả năng chịu đựng lỗi đó sẽ yêu cầu lưu trữ web ở không gian—chúc may mắn khi mục ngân sách đó được phê duyệt.  Vì vậy, sẽ chỉ có ý nghĩa khi nói về việc chấp nhận *một số loại lỗi nhất định*.

Lưu ý rằng một lỗi không giống như một lỗi \[2\]. Lỗi thường được định nghĩa là một thành phần của hệ thống đi chệch khỏi thông số kỹ thuật của nó, trong khi *lỗi* là khi toàn bộ hệ thống ngừng cung cấp dịch vụ cần thiết cho người dùng. Không thể giảm xác suất xảy ra lỗi xuống 0;  do đó, tốt nhất là thiết kế các cơ chế chịu lỗi để ngăn chặn lỗi gây ra lỗi. Trong cuốn sách này, chúng tôi đề cập đến một số kỹ thuật để xây dựng các hệ thống đáng tin cậy từ các bộ phận không đáng tin cậy.

Ngược lại, trong các hệ thống có khả năng chịu lỗi như vậy, việc  *tăng* tỷ lệ lỗi bằng cách cố tình kích hoạt chúng là điều hợp lý—ví dụ: bằng cách tắt ngẫu nhiên các quy trình riêng lẻ mà không có cảnh báo. Nhiều lỗi nghiêm trọng thực chất là do xử lý lỗi kém \[3\];  bằng cách cố tình gây ra lỗi, bạn đảm bảo rằng bộ máy có khả năng chịu lỗi liên tục được vận hành và kiểm tra, điều này có thể làm tăng sự tin cậy của bạn rằng các lỗi sẽ được xử lý chính xác khi chúng xảy ra một cách tự nhiên.  Netflix  *Chaos* *Monkey* \[4\] là một ví dụ về cách tiếp cận này.

Mặc dù chúng ta thường thích chấp nhận lỗi hơn là ngăn ngừa lỗi, nhưng có những trường hợp phòng bệnh hơn chữa bệnh (ví dụ: vì không có cách chữa trị).  Đây là trường hợp liên quan đến các vấn đề bảo mật, chẳng hạn: nếu kẻ tấn công đã xâm phạm hệ thống và giành được quyền truy cập vào dữ liệu nhạy cảm thì sự kiện đó sẽ không thể hoàn tác được.  Tuy nhiên, cuốn sách này chủ yếu đề cập đến các loại lỗi có thể chữa được, như được mô tả trong các phần sau.

## Lỗi phần cứng

Khi chúng ta nghĩ đến nguyên nhân gây ra lỗi hệ thống, chúng ta nhanh chóng nghĩ đến lỗi phần cứng. Đĩa cứng bị hỏng, RAM bị lỗi, lưới điện mất điện, ai đó cắm nhầm cáp mạng.  Bất kỳ ai đã từng làm việc với các trung tâm dữ liệu lớn đều có thể cho bạn biết rằng những điều này *luôn xảy ra* khi bạn có nhiều máy.

Đĩa cứng được báo cáo là có thời gian hư hỏng trung bình (MTTF) khoảng 10 đến 50 năm \[5, 6\]. Do đó, trên một cụm lưu trữ có 10.000 đĩa, chúng ta dự kiến trung bình có một đĩa sẽ chết mỗi ngày.

Phản ứng đầu tiên của chúng tôi thường là thêm dự phòng vào các thành phần phần cứng riêng lẻ để giảm tỷ lệ lỗi của hệ thống. Đĩa có thể được thiết lập theo cấu hình RAID, máy chủ có thể có nguồn điện kép và CPU có thể thay thế nóng, đồng thời trung tâm dữ liệu có thể có pin và máy phát điện diesel để cấp nguồn dự phòng.  Khi một thành phần bị hỏng, thành phần dư thừa có thể thay thế nó trong khi thành phần bị hỏng sẽ được thay thế.  Cách tiếp cận này không thể ngăn chặn hoàn toàn các sự cố phần cứng gây ra lỗi, nhưng nó được hiểu rõ và thường có thể giúp máy hoạt động không bị gián đoạn trong nhiều năm.

**Reliability** **|** **7**

Cho đến gần đây, sự dư thừa của các thành phần phần cứng là đủ cho hầu hết các ứng dụng, vì nó khiến cho một máy đơn lẻ bị hỏng hoàn toàn là khá hiếm. Miễn là bạn có thể khôi phục bản sao lưu vào máy mới khá nhanh chóng thì thời gian ngừng hoạt động trong trường hợp xảy ra lỗi không phải là nghiêm trọng trong hầu hết các ứng dụng.  Do đó, khả năng dự phòng nhiều máy chỉ được yêu cầu bởi một số ít ứng dụng mà tính sẵn sàng cao là thực sự cần thiết.

Tuy nhiên, khi khối lượng dữ liệu và nhu cầu tính toán của ứng dụng tăng lên, ngày càng có nhiều ứng dụng bắt đầu sử dụng số lượng máy lớn hơn, điều này làm tăng tỷ lệ lỗi phần cứng một cách tương ứng. Hơn nữa, trong một số nền tảng đám mây như Amazon Web Services (AWS), trường hợp máy ảo không khả dụng mà không có cảnh báo là khá phổ biến \[7\], vì các nền tảng này được thiết kế để ưu tiên tính linh hoạt và độ linh hoạti so với độ tin cậy của một máy.

Do đó, có một bước tiến hướng tới các hệ thống có thể chịu đựng được việc mất toàn bộ máy móc, bằng cách ưu tiên sử dụng các kỹ thuật chịu lỗi phần mềm hoặc bổ sung cho dự phòng phần cứng.  Những hệ thống như vậy cũng có những lợi thế về vận hành: hệ thống một máy chủ yêu cầu thời gian ngừng hoạt động theo kế hoạch nếu bạn cần khởi động lại máy (ví dụ: để áp dụng các bản vá bảo mật hệ điều hành), trong khi một hệ thống có thể chịu được lỗi máy có thể được vá từng nút một mà không có thời gian ngừng hoạt động của toàn bộ hệ thống (a *nâng cấp luân phiên*; xem Chương 4). **Lỗi phần mềm** Chúng ta thường coi các lỗi phần cứng là ngẫu nhiên và độc lập với nhau: lỗi ổ đĩa của máy này không có nghĩa là ổ đĩa của máy khác cũng sẽ bị lỗi. Có thể có những mối tương quan yếu (ví dụ do một nguyên nhân chung, chẳng hạn như nhiệt độ trong giá máy chủ), nhưng nếu không thì khó có khả năng một số lượng lớn thành phần phần cứng bị lỗi cùng một lúc.

Một loại lỗi khác là lỗi hệ thống trong hệ thống \[8\].  Những lỗi như vậy khó dự đoán hơn và vì chúng có mối tương quan giữa các nút nên chúng có xu hướng gây ra nhiều lỗi hệ thống hơn các lỗi phần cứng không tương quan \[5\]. Ví dụ bao gồm:

- Một lỗi phần mềm khiến mọi phiên bản của máy chủ ứng dụng gặp sự cố khi có một đầu vào xấu cụ thể. Ví dụ, hãy xem xét giây nhuận vào ngày 30 tháng 6 năm 2012, khiến nhiều ứng dụng bị treo đồng thời do lỗi trong nhân Linux \[9\].
- Một quy trình chạy nhanh sử dụng hết một số tài nguyên được chia sẻ—thời gian CPU, bộ nhớ, dung lượng ổ đĩa hoặc băng thông mạng.

i. Defined in “Approaches for Coping with Load” on page 17.

- Một dịch vụ mà hệ thống phụ thuộc vào đó bị chậm lại, không phản hồi hoặc bắt đầu trả về các phản hồi bị lỗi.
- Lỗi xếp tầng, trong đó một lỗi nhỏ ở một thành phần sẽ gây ra lỗi ở thành phần khác, từ đó gây ra các lỗi khác \[10\].

Các lỗi gây ra các loại lỗi phần mềm này thường không hoạt động trong một thời gian dài cho đến khi chúng được kích hoạt bởi một loạt tình huống bất thường. Trong những trường hợp đó, người ta phát hiện ra rằng phần mềm đang đưa ra một số loại giả định về môi trường của nó—và mặc dù giả định đó thường đúng nhưng cuối cùng nó không còn đúng vì một số lý do \[11\].

Không có giải pháp nhanh chóng cho vấn đề lỗi hệ thống trong phần mềm.  Rất nhiều điều nhỏ nhặt có thể hữu ích: suy nghĩ cẩn thận về các giả định và tương tác trong hệ thống;  kiểm tra kỹ lưỡng;  cách ly quy trình;  cho phép các tiến trình gặp sự cố và khởi động lại; đo lường, giám sát và phân tích hành vi của hệ thống trong sản xuất. Nếu một hệ thống được kỳ vọng sẽ cung cấp một số đảm bảo nào đó (ví dụ: trong hàng đợi tin nhắn, số lượng tin nhắn đến bằng số lượng tin nhắn đi), thì nó có thể liên tục tự kiểm tra trong khi đang chạy và đưa ra cảnh báo nếu tìm thấy sự khác biệt \[12\].

### Lỗi của con người

Con người thiết kế và xây dựng các hệ thống phần mềm và những người vận hành duy trì hệ thống hoạt động cũng là con người.  Ngay cả khi họ có những ý định tốt nhất, con người vẫn được coi là không đáng tin cậy. Ví dụ, một nghiên cứu về các dịch vụ internet lớn cho thấy lỗi cấu hình của nhà khai thác là nguyên nhân hàng đầu gây ra tình trạng ngừng hoạt động, trong khi lỗi phần cứng (máy chủ hoặc mạng) chỉ đóng vai trò trong 10–25% số lần ngừng hoạt động \[13\]. Làm thế nào để chúng ta làm cho hệ thống của mình trở nên đáng tin cậy, bất chấp con người không đáng tin cậy? Các hệ thống tốt nhất kết hợp một số phương pháp:

- Thiết kế hệ thống theo cách giảm thiểu khả năng xảy ra lỗi.  Ví dụ: các phần tóm tắt, API và giao diện quản trị được thiết kế tốt giúp bạn dễ dàng thực hiện “điều đúng đắn” và ngăn cản “điều sai trái”. Tuy nhiên, nếu các giao diện quá hạn chế, mọi người sẽ làm việc xung quanh chúng, phủ nhận lợi ích của chúng, vì vậy đây là một sự cân bằng khó thực hiện đúng.
- Tách biệt những nơi mọi người mắc nhiều sai lầm nhất với những nơi họ có thể gây ra thất bại.  Đặc biệt, cung cấp môi trường  *hộp cát* phi sản xuất đầy đủ tính năng nơi mọi người có thể khám phá và thử nghiệm một cách an toàn, sử dụng dữ liệu thực mà không ảnh hưởng đến người dùng thực.
- Kiểm thử kỹ lưỡng ở mọi cấp độ, từ kiểm thử đơn vị đến kiểm thử tích hợp toàn hệ thống và kiểm thử thủ công \[3\].  Kiểm thử tự động được sử dụng rộng rãi, được hiểu rõ và đặc biệt có giá trị để giải quyết các trường hợp góc cạnh hiếm khi phát sinh trong hoạt động bình thường.

**Reliability** **|** **9**

- Cho phép phục hồi nhanh chóng và dễ dàng từ lỗi của con người, để giảm thiểu tác động trong trường hợp xảy ra lỗi. Ví dụ: thực hiện nhanh chóng khôi phục các thay đổi về cấu hình, triển khai mã mới dần dần (để bất kỳ lỗi không mong muốn nào chỉ ảnh hưởng đến một nhóm nhỏ người dùng) và cung cấp các công cụ để tính toán lại dữ liệu (trong trường hợp tính toán cũ không chính xác).
- Thiết lập giám sát chi tiết và rõ ràng, chẳng hạn như số liệu hiệu suất và tỷ lệ lỗi. Trong các ngành kỹ thuật khác, điều này được gọi là  *đo từ xa*.  (Khi tên lửa đã rời khỏi mặt đất, phép đo từ xa là điều cần thiết để theo dõi những gì đang xảy ra và để hiểu các lỗi thất bại \[14\].) Việc giám sát có thể cho chúng ta thấy các tín hiệu cảnh báo sớm và cho phép chúng ta kiểm tra xem có bất kỳ giả định hoặc ràng buộc nào đang bị vi phạm hay không. Khi xảy ra sự cố, số liệu có thể có giá trị trong việc chẩn đoán sự cố.
- Triển khai các hoạt động đào tạo và thực hành quản lý tốt—một khía cạnh phức tạp và quan trọng, nằm ngoài phạm vi của cuốn sách này.

### Độ tin cậy quan trọng như thế nào?

Độ tin cậy không chỉ dành cho các nhà máy điện hạt nhân và phần mềm điều khiển không lưu—các ứng dụng thông thường hơn cũng được kỳ vọng sẽ hoạt động đáng tin cậy.  Lỗi trong các ứng dụng kinh doanh gây mất năng suất (và rủi ro pháp lý nếu số liệu được báo cáo không chính xác) và việc ngừng hoạt động của các trang web thương mại điện tử có thể gây ra tổn thất lớn về doanh thu và tổn hại đến danh tiếng.

Ngay cả trong các ứng dụng “không quan trọng”, chúng tôi vẫn có trách nhiệm với người dùng của mình.  Hãy xem xét một phụ huynh lưu trữ tất cả hình ảnh và video về con cái của họ trong ứng dụng ảnh của bạn \[15\].  Họ sẽ cảm thấy thế nào nếu cơ sở dữ liệu đó đột nhiên bị hỏng?  Họ có biết cách khôi phục nó từ bản sao lưu không?

Có những tình huống trong đó chúng ta có thể chọn hy sinh độ tin cậy để giảm chi phí phát triển (ví dụ: khi phát triển một sản phẩm nguyên mẫu cho một thị trường chưa được chứng minh) hoặc chi phí vận hành (ví dụ: đối với một dịch vụ có biên lợi nhuận rất hẹp) - nhưng chúng ta phải hết sức lưu ý khi nào chúng ta đang đi tắt đón đầu. **Scalability** Ngay cả khi một hệ thống hiện đang hoạt động đáng tin cậy, điều đó không có nghĩa là nó nhất thiết sẽ hoạt động đáng tin cậy trong tương lai. Một lý do phổ biến dẫn đến sự xuống cấp là tải tăng lên: có lẽ hệ thống đã tăng từ 10.000 người dùng đồng thời lên 100.000 người dùng đồng thời, hoặc từ 1 triệu lên 10 triệu.  Có lẽ nó đang xử lý khối lượng dữ liệu lớn hơn nhiều so với trước đây.

*Khả năng mở rộng* là thuật ngữ chúng tôi sử dụng để mô tả khả năng của hệ thống trong việc đối phó với tải tăng lên. Tuy nhiên, hãy lưu ý rằng đó không phải là nhãn một chiều mà chúng ta có thể gắn vào hệ thống: thật vô nghĩa khi nói “X có khả năng mở rộng” hoặc “Y không có tỷ lệ”.  Đúng hơn là đang thảo luận khả năng mở rộng có nghĩa là xem xét các câu hỏi như “Nếu hệ thống phát triển theo một cách cụ thể, chúng ta có những lựa chọn nào để đối phó với sự tăng trưởng đó?” và “Làm cách nào chúng tôi có thể thêm tài nguyên máy tính để xử lý tải bổ sung?”

## Mô tả tải

Đầu tiên chúng ta cần mô tả ngắn gọn tải hiện tại trên hệ thống; chỉ khi đó chúng ta mới có thể thảo luận về các câu hỏi về tăng trưởng (điều gì sẽ xảy ra nếu tải trọng của chúng ta tăng gấp đôi?). Tải có thể được mô tả bằng một vài con số mà chúng tôi gọi là  *tham số tải*.  Lựa chọn tham số tốt nhất tùy thuộc vào kiến trúc hệ thống của bạn: đó có thể là yêu cầu mỗi giây đối với máy chủ web, tỷ lệ đọc và ghi trong cơ sở dữ liệu, số lượng người dùng hoạt động đồng thời trong phòng trò chuyện, tốc độ truy cập trên bộ đệm hoặc thứ gì khác. Có lẽ trường hợp trung bình là điều quan trọng đối với bạn, hoặc có lẽ nút cổ chai của bạn bị chi phối bởi một số ít trường hợp cực đoan.

Để làm cho ý tưởng này cụ thể hơn, hãy lấy Twitter làm ví dụ, sử dụng dữ liệu được công bố vào tháng 11 năm 2012 \[16\]. Hai hoạt động chính của Twitter là:

*Đăng tweet* Người dùng có thể xuất bản một tin nhắn mới cho những người theo dõi họ (trung bình 4,6k yêu cầu/giây, cao nhất là hơn 12k yêu cầu/giây).

*Dòng thời gian tại nhà* Người dùng có thể xem các tweet được đăng bởi những người họ theo dõi (300k yêu cầu/giây).

Chỉ cần xử lý 12.000 lượt viết mỗi giây (tốc độ cao nhất để đăng tweet) sẽ khá dễ dàng. Tuy nhiên, thách thức mở rộng quy mô của Twitter chủ yếu không phải do số lượng tweet mà do  *lượng người hâm mộ*ii—mỗi người dùng theo dõi nhiều người và mỗi người dùng được nhiều người theo dõi. Nhìn chung có hai cách để thực hiện hai hoạt động này:

1. Đăng một tweet chỉ cần chèn tweet mới vào bộ sưu tập tweet toàn cầu. Khi người dùng yêu cầu dòng thời gian tại nhà của họ, hãy tra cứu tất cả những người họ theo dõi, tìm tất cả các tweet cho từng người dùng đó và hợp nhất chúng (sắp xếp theo thời gian). Trong cơ sở dữ liệu quan hệ như trong Hình 1-2, bạn có thể viết một truy vấn như:

```
SELECT tweets.*, users.* FROM tweets
  JOIN users   ON tweets.sender_id    = users.id
  JOIN follows ON follows.followee_id = users.id
  WHERE follows.follower_id = current_user
```

ii. A term borrowed from electronic engineering, where it describes the number of logic gate inputs that are attached to another gate’s output. The output needs to supply enough current to drive all the attached inputs. In transaction processing systems, we use it to describe the number of requests to other services that we need to make in order to serve one incoming request.

**Scalability** **|** **11**

2. Duy trì bộ đệm cho dòng thời gian tại nhà của mỗi người dùng—như hộp thư chứa các tweet cho mỗi người dùng người nhận (xem Hình 1-3).  Khi người dùng *đăng một tweet*, hãy tra cứu tất cả những người theo dõi người dùng đó và chèn tweet mới vào từng bộ đệm dòng thời gian tại nhà của họ. Yêu cầu đọc dòng thời gian tại nhà lúc đó rẻ vì kết quả của nó đã được tính toán trước.

![Hình](/img/p034-6.jpg)

*Hình 1-2. Lược đồ quan hệ đơn giản để triển khai dòng thời gian trên trang chủ Twitter.*

![Hình](/img/p034-7.jpg)

*Hình 1-3. Đường dẫn dữ liệu của Twitter để phân phối các tweet tới những người* *theo dõi, với các thông số tải kể từ tháng 11 năm 2012 \[16\].*

Phiên bản đầu tiên của Twitter sử dụng phương pháp 1, nhưng hệ thống gặp khó khăn trong việc theo kịp lượng truy vấn dòng thời gian tại nhà, vì vậy công ty đã chuyển sang phương pháp 2. Cách này hoạt động tốt hơn vì tỷ lệ trung bình của các tweet được xuất bản thấp hơn gần hai bậc so với tỷ lệ đọc trên dòng thời gian tại nhà, và vì vậy trong trường hợp này, tốt hơn là nên thực hiện nhiều công việc hơn vào thời gian viết và ít hơn vào thời gian đọc. Tuy nhiên, nhược điểm của phương pháp 2 là việc đăng một dòng tweet hiện nay đòi hỏi nhiều công sức hơn. Trung bình, một tweet được gửi tới khoảng 75 người theo dõi, do đó, 4,6 nghìn tweet mỗi giây sẽ trở thành 345 nghìn lượt ghi mỗi giây vào bộ đệm dòng thời gian tại nhà. Nhưng mức trung bình này che giấu sự thật rằng số lượng người theo dõi trên mỗi người dùng rất khác nhau và một số người dùng có hơn 30 triệu người theo dõi. Điều này có nghĩa là một tweet có thể dẫn đến hơn 30 triệu lượt viết trên dòng thời gian tại nhà!  Thực hiện việc này một cách kịp thời—Twitter cố gắng gửi tweet đến những người theo dõi trong vòng năm giây—là một thách thức đáng kể. Trong ví dụ về Twitter, việc phân bổ số người theo dõi trên mỗi người dùng (có thể được tính bằng tần suất tweet của những người dùng đó) là một tham số tải chính để thảo luận về khả năng mở rộng, vì nó xác định lượng fan-out. Ứng dụng của bạn có thể có những đặc điểm rất khác nhau, nhưng bạn có thể áp dụng các nguyên tắc tương tự để suy luận về tải của nó. Vòng xoắn cuối cùng của giai thoại Twitter: giờ đây cách tiếp cận 2 đã được triển khai mạnh mẽ, Twitter đang chuyển sang kết hợp cả hai cách tiếp cận. Hầu hết các tweet của người dùng tiếp tục được đưa ra theo dòng thời gian tại nhà vào thời điểm chúng được đăng, nhưng một số ít người dùng có số lượng người theo dõi rất lớn (tức là những người nổi tiếng) sẽ được loại trừ khỏi lượt hâm mộ này. Các dòng tweet từ bất kỳ người nổi tiếng nào mà người dùng có thể theo dõi đều được tìm nạp riêng biệt và hợp nhất với dòng thời gian tại nhà của người dùng đó khi nó được đọc, như trong phương pháp 1. Phương pháp kết hợp này có thể mang lại hiệu suất tốt nhất quán. Chúng ta sẽ xem lại ví dụ này trong Chương 12 sau khi đã đề cập đến một số nền tảng kỹ thuật hơn.

## Mô tả hiệu suất

Khi đã mô tả tải trên hệ thống của mình, bạn có thể điều tra điều gì xảy ra khi tải tăng. Bạn có thể nhìn nó theo hai cách:

- Khi bạn tăng tham số tải và giữ nguyên tài nguyên hệ thống (CPU, bộ nhớ, băng thông mạng, v.v.), hiệu suất hệ thống của bạn bị ảnh hưởng như thế nào?
- Khi bạn tăng tham số tải, bạn cần tăng tài nguyên bao nhiêu nếu muốn giữ hiệu suất không thay đổi?

Cả hai câu hỏi đều yêu cầu số hiệu hiệu suất, vì vậy chúng ta hãy xem xét ngắn gọn việc mô tả hiệu suất của một hệ thống.

Trong hệ thống xử lý hàng loạt như Hadoop, chúng tôi thường quan tâm đến *thông* *lượng*—số lượng bản ghi chúng tôi có thể xử lý mỗi giây hoặc tổng thời gian cần thiết để chạy một công việc trên tập dữ liệu có kích thước nhất định.iii Trong các hệ thống trực tuyến, điều thường quan trọng hơn là  *thời gian phản hồi* của dịch vụ—tức là khoảng thời gian từ khi khách hàng gửi yêu cầu đến khi nhận được phản hồi.

iii. In an ideal world, the running time of a batch job is the size of the dataset divided by the throughput. In practice, the running time is often longer, due to skew (data not being spread evenly across worker processes) and needing to wait for the slowest task to complete.

**Scalability** **|** **13**

**Độ trễ và thời gian phản hồi**

*Độ trễ* và  *thời gian phản hồi* thường được sử dụng đồng nghĩa nhưng chúng không giống nhau. Thời gian phản hồi là những gì khách hàng nhìn thấy: ngoài thời gian thực tế để xử lý yêu cầu (*thời gian dịch vụ*), nó còn bao gồm độ trễ mạng và độ trễ xếp hàng. Độ trễ là khoảng thời gian mà một yêu cầu đang chờ để được xử lý—trong thời gian đó nó *tiềm ẩn*, đang chờ dịch vụ \[17\].

Ngay cả khi bạn chỉ thực hiện đi thực hiện lại cùng một yêu cầu, bạn sẽ nhận được thời gian phản hồi hơi khác nhau trong mỗi lần thử.  Trong thực tế, trong một hệ thống xử lý nhiều yêu cầu khác nhau, thời gian phản hồi có thể khác nhau rất nhiều.  Do đó, chúng ta cần coi thời gian phản hồi không phải là một con số mà là *sự phân bổ* các giá trị mà bạn có thể đo lường. Trong Hình 1-4, mỗi thanh màu xám thể hiện một yêu cầu đối với một dịch vụ và chiều cao của nó cho biết yêu cầu đó mất bao lâu.  Hầu hết các yêu cầu đều có tốc độ khá nhanh, nhưng đôi khi có *các yêu cầu ngoại lệ* mất nhiều thời gian hơn. Có lẽ các yêu cầu chậm về bản chất sẽ đắt hơn, chẳng hạn như vì chúng xử lý nhiều dữ liệu hơn. Nhưng ngay cả trong trường hợp bạn cho rằng tất cả các yêu cầu đều diễn ra trong cùng một khoảng thời gian, thì bạn vẫn gặp phải biến thể: độ trễ bổ sung ngẫu nhiên có thể được tạo ra do chuyển ngữ cảnh sang quy trình nền, mất gói mạng và truyền lại TCP, tạm dừng thu thập rác, lỗi trang buộc phải đọc từ đĩa, rung cơ học trong giá máy chủ \[18\] hoặc nhiều nguyên nhân khác.

![Hình](/img/p036-8.jpg)

*Hình 1-4. Minh họa giá trị trung bình và phần trăm: thời gian phản hồi cho* *một mẫu gồm 100 yêu cầu đối với một dịch vụ.*

Người ta thường thấy *thời gian phản hồi trung bình* của một dịch vụ được báo cáo. (Nói đúng ra, thuật ngữ “trung bình” không đề cập đến bất kỳ công thức cụ thể nào, nhưng trong thực tế, nó thường được hiểu là *trung bình số học*: cho trước *n* giá trị, cộng tất cả các giá trị và chia cho *n*.) Tuy nhiên, giá trị trung bình không phải là thước đo tốt nếu bạn muốn biết thời gian phản hồi “điển hình” của mình, vì nó không cho bạn biết có bao nhiêu người dùng thực sự gặp phải điều đó sự chậm trễ.

Thông thường tốt hơn nên sử dụng *phần trăm*. Nếu bạn lấy danh sách thời gian phản hồi của mình và sắp xếp nó từ nhanh nhất đến chậm nhất thì  *trung vị* là điểm giữa: ví dụ: nếu thời gian phản hồi trung bình là 200 mili giây, điều đó có nghĩa là một nửa yêu cầu của bạn trả về trong thời gian dưới 200 mili giây và một nửa yêu cầu của bạn mất nhiều thời gian hơn thế.

Điều này làm cho số liệu trung bình trở thành một số liệu tốt nếu bạn muốn biết người dùng thường phải chờ bao lâu: một nửa số yêu cầu của người dùng được phân phối trong thời gian ngắn hơn thời gian phản hồi trung bình và nửa còn lại mất nhiều thời gian hơn thời gian trung bình. Trung vị còn được gọi là *phân vị thứ 50* và đôi khi được viết tắt là *p50*. Lưu ý rằng giá trị trung vị đề cập đến một yêu cầu duy nhất;  nếu người dùng thực hiện một số yêu cầu (trong suốt phiên hoặc do một số tài nguyên được đưa vào một trang), xác suất rằng ít nhất một trong số chúng chậm hơn mức trung bình sẽ lớn hơn 50%. Để biết mức độ ngoại lệ của bạn tệ đến mức nào, bạn có thể xem xét các phân vị cao hơn: các phân vị *95*, *99* và *99,9* là phổ biến (viết tắt *p95*, *p99* và *p999*). Chúng là các ngưỡng thời gian phản hồi mà tại đó 95%, 99% hoặc 99,9% yêu cầu nhanh hơn ngưỡng cụ thể đó. Ví dụ: nếu thời gian phản hồi ở phân vị thứ 95 là 1,5 giây, điều đó có nghĩa là 95/100 yêu cầu mất ít hơn 1,5 giây và 5/100 yêu cầu mất 1,5 giây trở lên. Điều này được minh họa trong Hình 1-4.

Tỷ lệ phần trăm cao về thời gian phản hồi, còn được gọi là  *độ trễ cuối*, rất quan trọng vì chúng ảnh hưởng trực tiếp đến trải nghiệm dịch vụ của người dùng.  Ví dụ: Amazon mô tả các yêu cầu về thời gian phản hồi đối với các dịch vụ nội bộ theo phân vị thứ 99,9, mặc dù nó chỉ ảnh hưởng đến 1 trên 1.000 yêu cầu. Điều này là do những khách hàng có yêu cầu chậm nhất thường là những người có nhiều dữ liệu nhất trong tài khoản của họ vì họ đã thực hiện nhiều giao dịch mua hàng—tức là họ là những khách hàng có giá trị nhất \[19\]. Điều quan trọng là phải làm cho những khách hàng đó hài lòng bằng cách đảm bảo rằng trang web hoạt động nhanh đối với họ: Amazon cũng nhận thấy rằng thời gian phản hồi tăng 100 mili giây sẽ làm giảm doanh số bán hàng xuống 1% \[20\] và những người khác báo cáo rằng tốc độ chậm 1 giây sẽ làm giảm chỉ số hài lòng của khách hàng xuống 16% \[21, 22\]. Mặt khác, việc tối ưu hóa phân vị thứ 99,99 (1 trong 10.000 yêu cầu chậm nhất) được coi là quá tốn kém và không mang lại đủ lợi ích cho mục đích của Amazon.  Việc giảm thời gian phản hồi ở phân vị rất cao là điều khó khăn vì chúng dễ bị ảnh hưởng bởi các sự kiện ngẫu nhiên ngoài tầm kiểm soát của bạn và lợi ích đang giảm dần.

Ví dụ: phần trăm thường được sử dụng trong  *mục tiêu cấp độ dịch vụ* (SLO) và  *thỏa* *thuận cấp độ dịch vụ* (SLA), các hợp đồng xác định hiệu suất dự kiến và tính khả dụng của dịch vụ. SLA có thể tuyên bố rằng dịch vụ được coi là hoạt động nếu nó có thời gian phản hồi trung bình dưới 200 mili giây và phân vị thứ 99 dưới 1 giây (nếu thời gian phản hồi dài hơn thì dịch vụ đó cũng có thể ngừng hoạt động) và dịch vụ có thể được yêu cầu phải tăng ít nhất 99,9% thời gian. Các số liệu này đặt ra kỳ vọng cho khách hàng sử dụng dịch vụ và cho phép khách hàng yêu cầu hoàn lại tiền nếu SLA không được đáp ứng. Sự chậm trễ trong hàng đợi thường chiếm phần lớn thời gian phản hồi ở tỷ lệ phần trăm cao.  Vì máy chủ chỉ có thể xử lý song song một số lượng nhỏ công việc (có giới hạn, đối với

**Scalability** **|** **15**

Ví dụ: theo số lõi CPU), chỉ cần một số lượng nhỏ yêu cầu chậm để duy trì quá trình xử lý các yêu cầu tiếp theo—hiệu ứng đôi khi được gọi là*chặn đầu dòng*.  Ngay cả khi các yêu cầu tiếp theo đó được xử lý nhanh trên máy chủ, máy khách sẽ thấy thời gian phản hồi tổng thể chậm do thời gian chờ yêu cầu trước đó hoàn tất.  Do hiệu ứng này, điều quan trọng là phải đo thời gian phản hồi từ phía khách hàng.

Khi tạo tải một cách giả tạo để kiểm tra khả năng mở rộng của hệ thống, máy khách tạo tải cần tiếp tục gửi yêu cầu một cách độc lập với thời gian phản hồi. Nếu khách hàng đợi yêu cầu trước đó hoàn thành trước khi gửi yêu cầu tiếp theo, thì hành vi đó có tác dụng khiến hàng đợi trong thử nghiệm ngắn hơn một cách giả tạo so với thực tế, điều này làm sai lệch các phép đo \[23\].

### Phần trăm trong thực tế

Tỷ lệ phần trăm cao trở nên đặc biệt quan trọng trong các dịch vụ phụ trợ được gọi nhiều lần như một phần của việc phục vụ một yêu cầu của người dùng cuối. Ngay cả khi bạn thực hiện các cuộc gọi song song, yêu cầu của người dùng cuối vẫn cần đợi cuộc gọi song song chậm nhất hoàn tất. Chỉ cần một lệnh gọi chậm cũng có thể khiến toàn bộ yêu cầu của người dùng cuối bị chậm, như được minh họa trong Hình 1-5.  Ngay cả khi chỉ một tỷ lệ nhỏ các cuộc gọi phụ trợ bị chậm thì khả năng nhận được cuộc gọi chậm sẽ tăng lên nếu yêu cầu của người dùng cuối yêu cầu nhiều cuộc gọi phụ trợ và do đó tỷ lệ yêu cầu của người dùng cuối cao hơn sẽ bị chậm (một hiệu ứng được gọi là *khuếch đại độ trễ* *đuôi* \[24\]).

Nếu muốn thêm phần trăm thời gian phản hồi vào bảng thông tin giám sát cho các dịch vụ của mình, bạn cần liên tục tính toán chúng một cách hiệu quả. Ví dụ: bạn có thể muốn duy trì một khoảng thời gian cuộn về thời gian phản hồi của các yêu cầu trong 10 phút qua. Mỗi phút, bạn tính toán giá trị trung bình và các phần trăm khác nhau trên các giá trị trong cửa sổ đó và vẽ các số liệu đó trên biểu đồ.

Cách triển khai ngây thơ là giữ danh sách thời gian phản hồi cho tất cả các yêu cầu trong khoảng thời gian và sắp xếp danh sách đó mỗi phút. Nếu điều đó quá kém hiệu quả đối với bạn, thì có những thuật toán có thể tính toán xấp xỉ phần trăm với chi phí bộ nhớ và CPU tối thiểu, chẳng hạn như phân rã chuyển tiếp \[25\], t-digest \[26\] hoặc HdrHistogram \[27\]. Xin lưu ý rằng việc tính trung bình các phần trăm, ví dụ: để giảm độ phân giải thời gian hoặc kết hợp dữ liệu từ một số máy, là vô nghĩa về mặt toán học—cách tổng hợp dữ liệu thời gian phản hồi đúng đắn là thêm biểu đồ \[28\].

![Hình](/img/p039-9.jpg)

*Hình 1-5. Khi cần nhiều lệnh gọi phụ trợ để phân phát một yêu cầu, chỉ cần một yêu* *cầu phụ trợ chậm duy nhất cũng có thể làm chậm toàn bộ yêu cầu của người dùng* *cuối.*

### Các phương pháp đối phó với tải trọng

Bây giờ chúng ta đã thảo luận về các tham số để mô tả tải và số liệu đo lường hiệu suất, chúng ta có thể bắt đầu thảo luận nghiêm túc về khả năng mở rộng: làm cách nào để duy trì hiệu suất tốt ngay cả khi các tham số tải của chúng ta tăng lên một mức nào đó? Một kiến trúc phù hợp với một mức tải khó có thể đáp ứng được mức tải gấp 10 lần đó. Nếu bạn đang làm việc trên một dịch vụ đang phát triển nhanh, có thể bạn sẽ cần phải suy nghĩ lại kiến trúc của mình theo từng mức tăng tải lớn—hoặc thậm chí có thể thường xuyên hơn thế.

Mọi người thường nói đến sự phân đôi giữa  *mở rộng quy mô* ( *chia tỷ lệ theo chiều* *dọc*, chuyển sang máy mạnh hơn) và  *chia tỷ lệ* ( *chia tỷ lệ theo chiều ngang*, phân phối tải trên nhiều máy nhỏ hơn). Việc phân phối tải trên nhiều máy còn được gọi là kiến trúc *không chia sẻ gì*. Một hệ thống có thể chạy trên một máy thường đơn giản hơn, nhưng các máy cao cấp có thể trở nên rất đắt tiền, do đó khối lượng công việc rất lớn thường không thể tránh khỏi việc mở rộng quy mô. Trong thực tế, kiến trúc tốt thường liên quan đến sự kết hợp thực tế của các phương pháp tiếp cận: ví dụ: sử dụng một số máy khá mạnh vẫn có thể đơn giản hơn và rẻ hơn so với một số lượng lớn máy ảo nhỏ.

Một số hệ thống *co giãn*, nghĩa là chúng có thể tự động thêm tài nguyên máy tính khi phát hiện tải tăng, trong khi các hệ thống khác được điều chỉnh quy mô theo cách thủ công (con người phân tích công suất và quyết định thêm nhiều máy hơn vào hệ thống). Một hệ thống đàn hồi có thể hữu ích nếu tải rất khó dự đoán, nhưng các hệ thống được điều chỉnh quy mô thủ công thì đơn giản hơn và có thể gặp ít bất ngờ hơn khi vận hành (xem “Tái cân bằng phân vùng” trên trang 209).

**Scalability** **|** **17**

Mặc dù việc phân phối các dịch vụ không trạng thái trên nhiều máy khá đơn giản, nhưng việc đưa các hệ thống dữ liệu có trạng thái từ một nút duy nhất sang thiết lập phân tán có thể gây ra nhiều phức tạp hơn nữa. Vì lý do này, sự khôn ngoan thông thường cho đến gần đây là giữ cơ sở dữ liệu của bạn trên một nút duy nhất (mở rộng quy mô) cho đến khi các yêu cầu về chi phí mở rộng hoặc tính sẵn sàng cao buộc bạn phải phân phối nó. Khi các công cụ và sự trừu tượng hóa dành cho hệ thống phân tán trở nên tốt hơn, nhận thức chung này có thể thay đổi, ít nhất là đối với một số loại ứng dụng. Có thể hình dung rằng các hệ thống dữ liệu phân tán sẽ trở thành mặc định trong tương lai, ngay cả đối với các trường hợp sử dụng không xử lý được khối lượng dữ liệu hoặc lưu lượng lớn. Trong suốt phần còn lại của cuốn sách này, chúng ta sẽ đề cập đến nhiều loại hệ thống dữ liệu phân tán và thảo luận về cách chúng hoạt động không chỉ về khả năng mở rộng mà còn về tính dễ sử dụng và khả năng bảo trì. Kiến trúc của các hệ thống hoạt động ở quy mô lớn thường có tính đặc thù cao đối với ứng dụng—không có cái gọi là kiến trúc chung, có thể mở rộng một kích thước phù hợp cho tất cả (được gọi một cách không chính thức là *nước sốt chia tỷ lệ thần* *kỳ*). Vấn đề có thể là khối lượng đọc, khối lượng ghi, khối lượng dữ liệu cần lưu trữ, độ phức tạp của dữ liệu, yêu cầu về thời gian phản hồi, kiểu truy cập hoặc (thường) một số kết hợp của tất cả những điều này cộng với nhiều vấn đề khác.

Ví dụ: một hệ thống được thiết kế để xử lý 100.000 yêu cầu mỗi giây, mỗi yêu cầu có kích thước 1 kB, trông rất khác so với hệ thống được thiết kế cho 3 yêu cầu mỗi phút, mỗi yêu cầu có kích thước 2 GB—mặc dù hai hệ thống có cùng thông lượng dữ liệu.

Một kiến trúc có khả năng mở rộng quy mô tốt cho một ứng dụng cụ thể được xây dựng dựa trên các giả định về hoạt động nào sẽ phổ biến và hoạt động nào hiếm gặp—các tham số tải. Nếu những giả định đó hóa ra là sai thì nỗ lực kỹ thuật để mở rộng quy mô tốt nhất là lãng phí và tệ nhất là phản tác dụng. Trong một công ty khởi nghiệp ở giai đoạn đầu hoặc một sản phẩm chưa được chứng minh, điều quan trọng hơn là có thể lặp lại nhanh chóng các tính năng của sản phẩm hơn là mở rộng quy mô theo một số tải trọng giả định trong tương lai. Mặc dù chúng dành riêng cho một ứng dụng cụ thể, tuy nhiên, các kiến trúc có thể mở rộng thường được xây dựng từ các khối xây dựng có mục đích chung, được sắp xếp theo các mẫu quen thuộc. Trong cuốn sách này, chúng tôi thảo luận về những khối và khuôn mẫu xây dựng đó.

### Khả năng bảo trì

Ai cũng biết rằng phần lớn chi phí của phần mềm không nằm ở việc phát triển ban đầu mà nằm ở việc bảo trì liên tục - sửa lỗi, giữ cho hệ thống hoạt động, điều tra lỗi, điều chỉnh nó cho phù hợp với nền tảng mới, sửa đổi nó cho các trường hợp sử dụng mới, trả nợ kỹ thuật và bổ sung các tính năng mới.

Tuy nhiên, thật không may, nhiều người làm việc trên hệ thống phần mềm không thích bảo trì cái gọi là hệ thống *cũ*—có lẽ nó liên quan đến việc sửa lỗi của người khác hoặc công việc- sử dụng các nền tảng hiện đã lỗi thời hoặc các hệ thống buộc phải làm những việc mà chúng chưa bao giờ được dự định làm. Mỗi hệ thống cũ đều gây khó chịu theo cách riêng của nó và vì vậy rất khó để đưa ra khuyến nghị chung để giải quyết chúng.

Tuy nhiên, chúng ta có thể và nên thiết kế phần mềm theo cách hy vọng nó sẽ giảm thiểu sự khó khăn trong quá trình bảo trì và do đó tránh được việc tự mình tạo ra phần mềm cũ. Để đạt được mục đích này, chúng ta sẽ đặc biệt chú ý đến ba nguyên tắc thiết kế cho hệ thống phần mềm:

*Khả năng hoạt động* Giúp các nhóm vận hành dễ dàng duy trì hệ thống hoạt động trơn tru.

*Sự đơn giản* Giúp các kỹ sư mới dễ dàng hiểu hệ thống bằng cách loại bỏ càng nhiều sự phức tạp càng tốt khỏi hệ thống. (Lưu ý rằng điều này không giống với tính đơn giản của giao diện người dùng.)

*Khả năng phát triển* Giúp các kỹ sư dễ dàng thực hiện các thay đổi đối với hệ thống trong tương lai, điều chỉnh hệ thống cho phù hợp với các trường hợp sử dụng không lường trước được khi yêu cầu thay đổi. Còn được gọi là *khả năng mở rộng*, *khả năng sửa đổi* hoặc *tính dẻo*. Như trước đây với độ tin cậy và khả năng mở rộng, không có giải pháp dễ dàng nào để đạt được những mục tiêu này.  Đúng hơn, chúng ta sẽ cố gắng nghĩ về các hệ thống có tính dễ vận hành, đơn giản và có khả năng phát triển.

**Khả năng vận hành: Giúp cuộc sống vận hành trở nên dễ dàng** Có ý kiến cho rằng “các hoạt động tốt thường có thể khắc phục được những hạn chế của phần mềm xấu (hoặc không đầy đủ), nhưng phần mềm tốt không thể chạy đáng tin cậy với các hoạt động kém” \[12\]. Mặc dù một số khía cạnh của hoạt động có thể và nên được tự động hóa, nhưng con người vẫn phải thiết lập quá trình tự động hóa đó ngay từ đầu và đảm bảo nó hoạt động chính xác.

Các nhóm vận hành rất quan trọng để giữ cho hệ thống phần mềm hoạt động trơn tru. Một nhóm vận hành tốt thường chịu trách nhiệm về những điều sau và hơn thế nữa \[29\]:

- Theo dõi tình trạng của hệ thống và nhanh chóng khôi phục dịch vụ nếu nó rơi vào trạng thái xấu
- Theo dõi nguyên nhân của sự cố, chẳng hạn như lỗi hệ thống hoặc hiệu suất bị suy giảm
- Luôn cập nhật phần mềm và nền tảng, bao gồm cả các bản vá bảo mật
- Theo dõi cách các hệ thống khác nhau ảnh hưởng lẫn nhau để có thể tránh được những thay đổi có vấn đề trước khi nó gây ra thiệt hại

**Maintainability** **|** **19**

- Dự đoán các vấn đề trong tương lai và giải quyết chúng trước khi chúng xảy ra (ví dụ: lập kế hoạch năng lực)
- Thiết lập các phương pháp và công cụ tốt để triển khai, quản lý cấu hình, v.v.
- Thực hiện các tác vụ bảo trì phức tạp, chẳng hạn như di chuyển ứng dụng từ nền tảng này sang nền tảng khác
- Duy trì tính bảo mật của hệ thống khi thay đổi cấu hình được thực hiện
- Xác định các quy trình giúp cho hoạt động có thể dự đoán được và giúp giữ cho môi trường sản xuất ổn định
- Duy trì kiến thức của tổ chức về hệ thống, ngay cả khi từng cá nhân đến và đi

Khả năng hoạt động tốt có nghĩa là thực hiện các công việc thường ngày trở nên dễ dàng, cho phép nhóm vận hành tập trung nỗ lực vào các hoạt động có giá trị cao.  Hệ thống dữ liệu có thể thực hiện nhiều việc khác nhau để thực hiện các công việc thường ngày một cách dễ dàng, bao gồm:

- Cung cấp khả năng hiển thị về hành vi thời gian chạy và nội bộ của hệ thống, với khả năng giám sát tốt
- Cung cấp hỗ trợ tốt cho tự động hóa và tích hợp với các công cụ tiêu chuẩn
- Tránh sự phụ thuộc vào từng máy riêng lẻ (cho phép dừng máy để bảo trì trong khi toàn bộ hệ thống vẫn tiếp tục chạy không bị gián đoạn)
- Cung cấp tài liệu tốt và mô hình hoạt động dễ hiểu (“Nếu tôi làm X, Y sẽ xảy ra”)
- Cung cấp hành vi mặc định tốt nhưng cũng cho phép quản trị viên tự do ghi đè các giá trị mặc định khi cần
- Tự phục hồi khi thích hợp nhưng cũng cung cấp cho quản trị viên quyền kiểm soát thủ công trạng thái hệ thống khi cần
- Thể hiện hành vi có thể dự đoán được, giảm thiểu những điều bất ngờ

### Sự đơn giản: Quản lý sự phức tạp

Các dự án phần mềm nhỏ có thể có mã đơn giản và biểu cảm thú vị, nhưng khi các dự án lớn hơn, chúng thường trở nên rất phức tạp và khó hiểu. Sự phức tạp này làm chậm lại tất cả những người cần làm việc trên hệ thống, làm tăng thêm chi phí bảo trì. Một dự án phần mềm sa lầy trong sự phức tạp đôi khi được mô tả như một *quả bóng* *bùn lớn* \[30\].

Có nhiều triệu chứng phức tạp có thể xảy ra: sự bùng nổ của không gian trạng thái, sự kết hợp chặt chẽ của các mô-đun, sự phụ thuộc rối rắm, cách đặt tên và thuật ngữ không nhất quán, các thủ thuật nhằm giải quyết các vấn đề về hiệu năng, cách sử dụng vỏ đặc biệt để giải quyết các vấn đề ở nơi khác, v.v. Người ta đã nói nhiều về chủ đề này rồi \[31, 32, 33\]. Khi sự phức tạp khiến việc bảo trì trở nên khó khăn, ngân sách và lịch trình thường bị vượt quá. Trong phần mềm phức tạp, cũng có nguy cơ xuất hiện lỗi cao hơn khi thực hiện thay đổi: khi các nhà phát triển khó hiểu và lý giải hệ thống hơn, các giả định ẩn, hậu quả không lường trước và các tương tác không mong muốn dễ bị bỏ qua hơn. Ngược lại, việc giảm độ phức tạp sẽ cải thiện đáng kể khả năng bảo trì của phần mềm và do đó, tính đơn giản phải là mục tiêu chính cho các hệ thống mà chúng tôi xây dựng.

Làm cho một hệ thống đơn giản hơn không nhất thiết có nghĩa là giảm bớt chức năng của nó; nó cũng có thể có nghĩa là loại bỏ sự phức tạp *ngẫu nhiên*. Moseley và Marks \[32\] định nghĩa sự phức tạp là ngẫu nhiên nếu nó không nằm trong vấn đề cố hữu mà phần mềm giải quyết (như người dùng thấy) mà chỉ phát sinh từ việc triển khai.

Một trong những công cụ tốt nhất mà chúng tôi có để loại bỏ sự phức tạp ngẫu nhiên là  *tính* *trừu tượng*.  Một sự trừu tượng tốt có thể che giấu rất nhiều chi tiết triển khai đằng sau một mặt tiền rõ ràng, dễ hiểu. Một sự trừu tượng hóa tốt cũng có thể được sử dụng cho nhiều ứng dụng khác nhau.  Việc tái sử dụng này không chỉ hiệu quả hơn so với việc triển khai lại một thứ tương tự nhiều lần mà còn dẫn đến phần mềm có chất lượng cao hơn vì những cải tiến về chất lượng trong thành phần trừu tượng sẽ mang lại lợi ích cho tất cả các ứng dụng sử dụng nó. Ví dụ: ngôn ngữ lập trình cấp cao là ngôn ngữ trừu tượng ẩn mã máy, thanh ghi CPU và hệ thống tòa nhà.  SQL là một sự trừu tượng hóa giúp ẩn các cấu trúc dữ liệu phức tạp trên đĩa và trong bộ nhớ, các yêu cầu đồng thời từ các máy khách khác và sự không nhất quán sau khi gặp sự cố. Tất nhiên, khi lập trình bằng ngôn ngữ cấp cao, chúng ta vẫn sử dụng mã máy; chúng tôi chỉ không sử dụng nó *trực tiếp*, bởi vì tính trừu tượng của ngôn ngữ lập trình giúp chúng tôi không phải suy nghĩ về nó.

Tuy nhiên, việc tìm kiếm sự trừu tượng tốt là rất khó. Trong lĩnh vực hệ thống phân tán, mặc dù có nhiều thuật toán tốt, nhưng vẫn chưa rõ ràng về cách chúng ta nên đóng gói chúng thành những phần trừu tượng để giúp chúng ta duy trì độ phức tạp của hệ thống ở mức có thể quản lý được.

Xuyên suốt cuốn sách này, chúng ta sẽ luôn để ý đến những cách trừu tượng tốt cho phép chúng ta trích xuất các phần của một hệ thống lớn thành các thành phần được xác định rõ ràng và có thể tái sử dụng.

**Khả năng phát triển: Tạo sự thay đổi dễ dàng** Rất khó có khả năng các yêu cầu hệ thống của bạn sẽ không thay đổi mãi mãi.  Chúng có nhiều khả năng thay đổi liên tục: bạn tìm hiểu các sự kiện mới, xuất hiện các trường hợp sử dụng không lường trước được trước đây, các ưu tiên kinh doanh thay đổi, người dùng yêu cầu mới

**Maintainability** **|** **21** tính năng, nền tảng mới thay thế nền tảng cũ, thay đổi yêu cầu pháp lý hoặc quy định, sự phát triển của hệ thống buộc phải thay đổi kiến trúc, v.v.

Về mặt quy trình tổ chức, mô hình làm việc *Agile* cung cấp một khuôn khổ để thích ứng với sự thay đổi. Cộng đồng Agile cũng đã phát triển các công cụ và mô hình kỹ thuật hữu ích khi phát triển phần mềm trong môi trường thường xuyên thay đổi, chẳng hạn như phát triển dựa trên thử nghiệm (TDD) và tái cấu trúc.

Hầu hết các cuộc thảo luận về các kỹ thuật Agile này tập trung vào quy mô cục bộ, khá nhỏ (một vài tệp mã nguồn trong cùng một ứng dụng). Trong cuốn sách này, chúng tôi tìm kiếm các cách tăng tính linh hoạt ở cấp độ hệ thống dữ liệu lớn hơn, có thể bao gồm một số ứng dụng hoặc dịch vụ khác nhau với các đặc điểm khác nhau. Ví dụ: bạn sẽ “tái cấu trúc” kiến trúc của Twitter để tập hợp các mốc thời gian tại nhà (“Mô tả tải” trên trang 11) từ cách tiếp cận 1 đến cách tiếp cận 2?

Sự dễ dàng mà bạn có thể sửa đổi hệ thống dữ liệu và điều chỉnh nó theo các yêu cầu thay đổi có liên quan chặt chẽ đến tính đơn giản và tính trừu tượng của nó: các hệ thống đơn giản và dễ hiểu thường dễ sửa đổi hơn các hệ thống phức tạp. Nhưng vì đây là một ý tưởng quan trọng nên chúng tôi sẽ sử dụng một từ khác để chỉ tính linh hoạt ở cấp độ hệ thống dữ liệu: *khả năng phát triển* \[34\].

## Tóm tắt

Trong chương này, chúng ta đã khám phá một số cách suy nghĩ cơ bản về các ứng dụng sử dụng nhiều dữ liệu.  Những nguyên tắc này sẽ hướng dẫn chúng ta trong phần còn lại của cuốn sách, nơi chúng ta đi sâu vào chi tiết kỹ thuật sâu sắc.

Một ứng dụng phải đáp ứng nhiều yêu cầu khác nhau để trở nên hữu ích.  Có *các yêu* *cầu về chức năng* (những gì cần thực hiện, chẳng hạn như cho phép dữ liệu được lưu trữ, truy xuất, tìm kiếm và xử lý theo nhiều cách khác nhau) và một số *các yêu cầu* *phi chức năng* (các thuộc tính chung như bảo mật, độ tin cậy, tuân thủ, khả năng mở rộng, tính tương thích và khả năng bảo trì).  Trong chương này chúng ta đã thảo luận chi tiết về độ tin cậy, khả năng mở rộng và khả năng bảo trì.

*Độ tin cậy* có nghĩa là làm cho hệ thống hoạt động chính xác, ngay cả khi xảy ra lỗi. Lỗi có thể ở phần cứng (thường là ngẫu nhiên và không tương quan), phần mềm (lỗi thường mang tính hệ thống và khó xử lý) và con người (đôi khi chắc chắn mắc lỗi). Kỹ thuật dung sai lỗi có thể che giấu một số loại lỗi nhất định đối với người dùng cuối.

*Khả năng mở rộng* có nghĩa là có các chiến lược để duy trì hiệu suất tốt, ngay cả khi tải tăng.  Để thảo luận về khả năng mở rộng, trước tiên chúng ta cần các cách mô tả tải và hiệu suất một cách định lượng.  Chúng tôi đã xem xét ngắn gọn các mốc thời gian tại nhà của Twitter như một ví dụ về việc mô tả phần trăm tải và thời gian phản hồi như một cách đo lường mỗi hình thức. Trong một hệ thống có thể mở rộng, bạn có thể bổ sung khả năng xử lý để duy trì độ tin cậy dưới tải trọng cao.

*Khả năng bảo trì* có nhiều khía cạnh, nhưng về bản chất, đó là giúp cuộc sống của các nhóm kỹ thuật và vận hành cần làm việc với hệ thống trở nên tốt đẹp hơn. Sự trừu tượng hóa tốt có thể giúp giảm độ phức tạp và làm cho hệ thống dễ sửa đổi và thích ứng hơn với các trường hợp sử dụng mới. Khả năng hoạt động tốt có nghĩa là có tầm nhìn tốt về tình trạng của hệ thống và có cách quản lý nó hiệu quả.

Thật không may, không có cách khắc phục dễ dàng nào để làm cho ứng dụng trở nên đáng tin cậy, có thể mở rộng hoặc có thể bảo trì được. Tuy nhiên, có một số mẫu và kỹ thuật nhất định liên tục xuất hiện lại trong các loại ứng dụng khác nhau. Trong một số chương tiếp theo, chúng ta sẽ xem xét một số ví dụ về hệ thống dữ liệu và phân tích cách chúng hoạt động hướng tới các mục tiêu đó. Ở phần sau của cuốn sách, ở Phần III, chúng ta sẽ xem xét các mô hình cho các hệ thống bao gồm một số thành phần hoạt động cùng nhau, chẳng hạn như mô hình trong Hình 1-1.

### References

\[1\] Michael Stonebraker và Uğur Çetintemel: “‘One Size Fits All’: Một ý tưởng mà thời gian đã đến và đi,” tại  *Hội nghị quốc tế lần thứ 21 về Kỹ thuật dữ liệu* (ICDE), tháng 4 năm 2005.

\[2\] Walter L. Heimerdinger và Charles B. Weinstock: “Khuôn khổ khái niệm về khả năng chịu lỗi hệ thống,” Báo cáo kỹ thuật CMU/SEI-92-TR-033, Viện Kỹ thuật phần mềm, Đại học Carnegie Mellon, tháng 10 năm 1992.

\[3\] Ding Yuan, Yu Luo, Xin Zhuang, và những người khác: “Thử nghiệm đơn giản có thể ngăn chặn hầu hết các lỗi nghiêm trọng: Phân tích lỗi sản xuất trong các hệ thống sử dụng nhiều dữ liệu phân tán,” tại *Hội nghị chuyên đề USENIX lần thứ 11 về* *thiết kế và triển khai hệ điều hành* (OSDI), tháng 10 năm 2014.

\[4\] Yury Izrailevsky và Ariel Tseitlin: “Đội quân Simian của Netflix,”  *techblog.net‐* *flix.com*, ngày 19 tháng 7 năm 2011.

\[5\] Daniel Ford, François Labelle, Florentina I. Popovici, và cộng sự: “Tính khả dụng trong các Hệ thống lưu trữ phân tán toàn cầu,” tại  *Hội nghị chuyên đề USENIX lần* *thứ 9 về Thiết kế và triển khai hệ điều hành* (OSDI), tháng 10 năm 2010.

\[6\] Brian Beach: “Bản cập nhật về độ tin cậy của ổ cứng - Tháng 9 năm 2014,” *backblaze.com*, ngày 23 tháng 9 năm 2014.

\[7\] Laurie Voss: “AWS: Điều tốt, điều xấu và điều xấu,” *blog.awe.sm*, ngày 18 tháng 12 năm 2012.

\[8\] Haryadi S. Gunawi, Mingzhe Hao, Tanakorn Leesatapornwongsa, et al.: “Lỗi nào tồn tại trên đám mây?,” tại  *Hội nghị chuyên đề ACM lần thứ 5 về Điện toán đám* *mây* (SoCC), tháng 11 năm 2014. doi:10.1145/2670979.2670986 \[9\] Nelson Minar: “Nhảy vọt thứ hai làm sập một nửa Internet,”  *somebits.com*, ngày 3 tháng 7 năm 2012.

\[10\] Dịch vụ web của Amazon: “Tóm tắt về sự gián đoạn dịch vụ Amazon EC2 và Amazon RDS ở khu vực miền Đông Hoa Kỳ,” *aws.amazon.com*, ngày 29 tháng 4 năm 2011. \[11\] Richard I. Cook: “Các hệ thống phức tạp thất bại như thế nào,” Phòng thí nghiệm công nghệ nhận thức, tháng 4 năm 2000.

\[12\] Jay Kreps: “Nhận thức thực tế về độ tin cậy của hệ thống phân tán,” *blog.empathy‐ box.com*, ngày 19 tháng 3 năm 2012.

\[13\] David Oppenheimer, Archana Ganapathi và David A. Patterson: “Tại sao dịch vụ Internet thất bại và có thể làm gì với nó?” tại *Hội nghị chuyên đề USENIX lần thứ* *4 về công nghệ và hệ thống Internet* (USITS), tháng 3 năm 2003.

\[14\] Nathan Marz: “Các nguyên tắc của Công nghệ phần mềm, Phần 1,” *nathanmarz.com*, ngày 2 tháng 4 năm 2013.

\[15\] Michael Jurewitz: “Tác động của côn trùng đến con người,” *jury.me*, ngày 15 tháng 3 năm 2013.

\[16\] Raffi Krikorian: “Các mốc thời gian ở quy mô lớn,” tại *QCon San Francisco*, tháng 11 năm 2012.

\[17\] Martin Fowler: *Các mẫu Kiến trúc Ứng dụng Doanh nghiệp*. Addison Wesley, 2002. ISBN: 978-0-321-12742-6 \[18\] Kelly Sommers: “Sau tất cả những điều đó, điều gì đã gây ra độ trễ đĩa 500ms ngay cả khi chúng tôi thay thế máy chủ vật lý?” *twitter.com*, ngày 13 tháng 11 năm 2014. \[19\] Giuseppe DeCandia, Deniz Hastorun, Madan Jampani, và những người khác: “Dynamo: Kho lưu trữ giá trị khóa có tính sẵn sàng cao của Amazon,” tại *Hội nghị* *chuyên đề ACM lần thứ 21 về Nguyên tắc hệ điều hành* (SOSP), tháng 10 năm 2007.

\[20\] Greg Linden: “Làm cho dữ liệu trở nên hữu ích,” slide từ bài thuyết trình tại lớp Khai thác dữ liệu của Đại học Stanford (CS345), tháng 12 năm 2006.

\[21\] Tammy Everts: “Chi phí thực sự của thời gian chậm so với thời gian ngừng hoạt động,” *webperformanceto‐ day.com*, ngày 12 tháng 11 năm 2014.

\[22\] Jake Brutlag: “Các vấn đề về tốc độ đối với Tìm kiếm trên web của Google,” *googleresearch.blog-spot.co.uk*, ngày 22 tháng 6 năm 2009.

\[23\] Tyler Treat: “Mọi điều bạn biết về độ trễ đều sai,”  *Bravenew-geek.com*, ngày 12 tháng 12 năm 2015.

\[24\] Jeffrey Dean và Luiz André Barroso: “Cái đuôi ở quy mô,” *Truyền thông của* *ACM*, tập 56, số 2, trang 74–80, tháng 2 năm 2013. doi: 10.1145/2408776.2408794

\[25\] Graham Cormode, Vladislav Shkapenyuk, Divesh Srivastava và Bojian Xu: “Sự suy giảm về phía trước: Mô hình suy giảm thời gian thực tế cho các hệ thống phát trực tuyến,” tại  *Hội nghị quốc tế về kỹ thuật dữ liệu của IEEE lần thứ 25* (ICDE), tháng 3 năm 2009. \[26\] Ted Dunning và Otmar Ertl: “Tính toán lượng tử cực kỳ chính xác bằng cách sử dụng t-Digests,” *github.com*, tháng 3 năm 2014.

\[27\] Gil Tene: “HdrHistogram,” *hdrhistogram.org*.

\[28\] Baron Schwartz: “Tại sao phần trăm không hoạt động theo cách bạn nghĩ,” *vividcor-tex.com*, ngày 7 tháng 12 năm 2015.

\[29\] James Hamilton: “Về thiết kế và triển khai các dịch vụ trên quy mô Internet,” tại *Hội nghị quản trị hệ thống cài đặt lớn lần thứ 21* (LISA), tháng 11 năm 2007.

\[30\] Brian Foote và Joseph Yoder: “Quả bóng bùn lớn,” tại *Hội nghị lần thứ 4 về* *Ngôn ngữ mẫu của các chương trình* (PLoP), tháng 9 năm 1997.

\[31\] Frederick P Brooks: “Không có viên đạn bạc – Bản chất và tai nạn trong kỹ thuật phần mềm,” trong *Tháng thần thoại*, Ấn bản kỷ niệm, Addison-Wesley, 1995. ISBN: 978-0-201-83595-3 \[32\] Ben Moseley và Peter Marks: “Out of the Tar Pit,” tại  *Tiến bộ thực hành phần* *mềm BCS* (SPA), 2006.

\[33\] Rich Hickey: “Đơn giản được thực hiện dễ dàng,” tại *Vòng lặp kỳ lạ*, tháng 9 năm 2011.

\[34\] Hongyu Pei Breivold, Ivica Crnkovic và Peter J. Eriksson: “Phân tích khả năng phát triển phần mềm,” tại  *Hội nghị ứng dụng và phần mềm máy tính quốc tế thường* *niên lần thứ 32 của IEEE* (COMPSAC), tháng 7 năm 2008. doi:10.1109/COMPSAC.2008.50

![Hình](/img/p048-10.jpg)

