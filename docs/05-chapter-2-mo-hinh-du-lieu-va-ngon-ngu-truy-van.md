---
title: "CHAPTER 2 — Mô hình dữ liệu và ngôn ngữ truy vấn"
---

# CHAPTER 2 — Mô hình dữ liệu và ngôn ngữ truy vấn

*Giới hạn ngôn ngữ của tôi có nghĩa là giới hạn thế giới của tôi.* —Ludwig Wittgenstein, *Tractatus Logico-Philosophicus* (1922)

Mô hình dữ liệu có lẽ là phần quan trọng nhất trong quá trình phát triển phần mềm, bởi vì chúng có tác động sâu sắc: không chỉ đến cách viết phần mềm mà còn đến cách chúng ta *nghĩ về vấn đề* mà chúng ta đang giải quyết.

Hầu hết các ứng dụng được xây dựng bằng cách xếp lớp một mô hình dữ liệu lên trên một mô hình dữ liệu khác.  Đối với mỗi lớp, câu hỏi quan trọng là: nó *được thể hiện* như thế nào dưới dạng lớp bên dưới tiếp theo? Ví dụ:

1. Với tư cách là nhà phát triển ứng dụng, bạn nhìn vào thế giới thực (trong đó có con người, tổ chức, hàng hóa, hành động, dòng tiền, cảm biến, v.v.) và mô hình hóa nó theo các đối tượng hoặc cấu trúc dữ liệu và API thao tác các cấu trúc dữ liệu đó. Những cấu trúc đó thường dành riêng cho ứng dụng của bạn.
2. Khi bạn muốn lưu trữ các cấu trúc dữ liệu đó, bạn thể hiện chúng dưới dạng mô hình dữ liệu có mục đích chung, chẳng hạn như tài liệu JSON hoặc XML, bảng trong cơ sở dữ liệu quan hệ hoặc mô hình đồ thị.
3. Các kỹ sư xây dựng phần mềm cơ sở dữ liệu của bạn đã quyết định cách biểu diễn dữ liệu JSON/XML/quan hệ/đồ thị đó theo byte trong bộ nhớ, trên đĩa hoặc trên mạng.  Việc biểu diễn có thể cho phép dữ liệu được truy vấn, tìm kiếm, thao tác và xử lý theo nhiều cách khác nhau.
4. Ở cấp độ thấp hơn, các kỹ sư phần cứng đã tìm ra cách biểu diễn byte dưới dạng dòng điện, xung ánh sáng, từ trường, v.v.

Trong một ứng dụng phức tạp có thể có nhiều cấp độ trung gian hơn, chẳng hạn như API được xây dựng trên API, nhưng ý tưởng cơ bản vẫn giống nhau: mỗi lớp che giấu sự phức tạp của các lớp bên dưới nó bằng cách cung cấp một mô hình dữ liệu rõ ràng.  Những sự trừu tượng này cho phép khác nhau các nhóm người—ví dụ: các kỹ sư tại nhà cung cấp cơ sở dữ liệu và các nhà phát triển ứng dụng sử dụng cơ sở dữ liệu của họ—để làm việc cùng nhau một cách hiệu quả. Có nhiều loại mô hình dữ liệu khác nhau và mỗi mô hình dữ liệu đều thể hiện các giả định về cách nó sẽ được sử dụng. Một số cách sử dụng rất dễ dàng và một số không được hỗ trợ;  một số thao tác nhanh và một số hoạt động kém;  một số chuyển đổi dữ liệu có vẻ tự nhiên và một số lại khó xử.

Có thể mất rất nhiều nỗ lực để thành thạo chỉ một mô hình dữ liệu (hãy nghĩ xem có bao nhiêu cuốn sách về mô hình hóa dữ liệu quan hệ). Việc xây dựng phần mềm đã đủ khó, ngay cả khi chỉ làm việc với một mô hình dữ liệu và không phải lo lắng về hoạt động bên trong của nó.  Nhưng vì mô hình dữ liệu có ảnh hưởng sâu sắc đến những gì phần mềm ở trên có thể và không thể làm, nên điều quan trọng là phải chọn mô hình phù hợp với ứng dụng. Trong chương này, chúng ta sẽ xem xét một loạt các mô hình dữ liệu có mục đích chung để lưu trữ và truy vấn dữ liệu (điểm 2 trong danh sách trước).  Cụ thể, chúng ta sẽ so sánh mô hình quan hệ, mô hình tài liệu và một số mô hình dữ liệu dựa trên biểu đồ. Chúng tôi cũng sẽ xem xét các ngôn ngữ truy vấn khác nhau và so sánh các trường hợp sử dụng của chúng.  Trong Chương 3 chúng ta sẽ thảo luận về cách hoạt động của công cụ lưu trữ; nghĩa là các mô hình dữ liệu này được triển khai thực sự như thế nào (điểm 3 trong danh sách). **Mô hình quan hệ so với mô hình tài liệu** Mô hình dữ liệu nổi tiếng nhất hiện nay có lẽ là của SQL, dựa trên mô hình quan hệ do Edgar Codd đề xuất năm 1970 \[1\]: dữ liệu được tổ chức thành  *quan hệ* (được gọi là *bảng* trong SQL), trong đó mỗi quan hệ là một tập hợp không có thứ tự gồm *bộ* (*hàng* trong SQL). Mô hình quan hệ là một đề xuất lý thuyết và nhiều người vào thời điểm đó nghi ngờ liệu nó có thể được thực hiện một cách hiệu quả hay không.  Tuy nhiên, vào giữa những năm 1980, các hệ thống quản lý cơ sở dữ liệu quan hệ (RDBMS) và SQL đã trở thành công cụ được lựa chọn cho hầu hết những người cần lưu trữ và truy vấn dữ liệu với một số loại cấu trúc thông thường. Sự thống trị của cơ sở dữ liệu quan hệ đã kéo dài khoảng 25-30 năm — một sự vĩnh cửu trong lịch sử điện toán.

Nguồn gốc của cơ sở dữ liệu quan hệ nằm ở *xử lý dữ liệu kinh doanh*, được thực hiện trên các máy tính lớn vào những năm 1960 và 70. Các trường hợp sử dụng có vẻ nhàm chán theo quan điểm ngày nay: điển hình là *xử lý giao dịch* (thực hiện giao dịch bán hàng hoặc ngân hàng, đặt vé máy bay, lưu kho trong kho) và *xử lý hàng loạt* (lập hóa đơn cho khách hàng, bảng lương, báo cáo).

Các cơ sở dữ liệu khác vào thời điểm đó buộc các nhà phát triển ứng dụng phải suy nghĩ rất nhiều về cách thể hiện nội bộ của dữ liệu trong cơ sở dữ liệu. Mục tiêu của mô hình quan hệ là ẩn chi tiết triển khai đó đằng sau một giao diện rõ ràng hơn.

Trong những năm qua, đã có nhiều cách tiếp cận cạnh tranh để lưu trữ và truy vấn dữ liệu. Vào những năm 1970 và đầu những năm 1980, *mô hình mạng* và *mô hình phân* *cấp* là những lựa chọn thay thế chính, nhưng mô hình quan hệ đã thống trị chúng. Cơ sở dữ liệu đối tượng xuất hiện và biến mất vào cuối những năm 1980 và đầu những năm 1990.  Cơ sở dữ liệu XML xuất hiện vào đầu những năm 2000 nhưng mới chỉ được áp dụng ở một số thị trường thích hợp. Mỗi đối thủ cạnh tranh với mô hình quan hệ đã tạo ra rất nhiều sự cường điệu vào thời của nó, nhưng nó không bao giờ kéo dài \[2\].

Khi máy tính trở nên mạnh mẽ hơn và được nối mạng hơn, chúng bắt đầu được sử dụng cho các mục đích ngày càng đa dạng. Và đáng chú ý, cơ sở dữ liệu quan hệ hóa ra lại khái quát hóa rất tốt, vượt ra ngoài phạm vi xử lý dữ liệu kinh doanh ban đầu của chúng, cho nhiều trường hợp sử dụng khác nhau. Phần lớn những gì bạn thấy trên web ngày nay vẫn được cung cấp bởi cơ sở dữ liệu quan hệ, có thể là xuất bản trực tuyến, thảo luận, mạng xã hội, thương mại điện tử, trò chơi, ứng dụng năng suất phần mềm dưới dạng dịch vụ hoặc nhiều hơn thế nữa.

### Sự ra đời của NoSQL

Giờ đây, vào những năm 2010,  *NoSQL* là nỗ lực mới nhất nhằm lật đổ sự thống trị của mô hình quan hệ. Cái tên “NoSQL” thật đáng tiếc vì nó không thực sự đề cập đến bất kỳ công nghệ cụ thể nào—ban đầu nó chỉ được dự định đơn giản là một hashtag hấp dẫn trên Twitter cho một cuộc gặp gỡ trên các cơ sở dữ liệu phi quan hệ, phân tán, nguồn mở vào năm 2009 \[3\]. Tuy nhiên, thuật ngữ này đã gây chấn động và nhanh chóng lan truyền trong cộng đồng khởi nghiệp web và hơn thế nữa. Một số hệ thống cơ sở dữ liệu thú vị hiện được liên kết với hashtag #NoSQL và nó đã được diễn giải lại từ trước thành *Không* *chỉ SQL* \[4\]. Có một số động lực thúc đẩy việc áp dụng cơ sở dữ liệu NoSQL, bao gồm:

- Nhu cầu về khả năng mở rộng lớn hơn cơ sở dữ liệu quan hệ có thể dễ dàng đạt được, bao gồm các bộ dữ liệu rất lớn hoặc thông lượng ghi rất cao
- Sự ưu tiên rộng rãi dành cho phần mềm nguồn mở và miễn phí hơn các sản phẩm cơ sở dữ liệu thương mại
- Các hoạt động truy vấn chuyên biệt không được mô hình quan hệ hỗ trợ tốt
- Thất vọng với sự hạn chế của các lược đồ quan hệ và mong muốn có một mô hình dữ liệu năng động và biểu cảm hơn \[5\]

Các ứng dụng khác nhau có các yêu cầu khác nhau và lựa chọn công nghệ tốt nhất cho một trường hợp sử dụng có thể khác với lựa chọn tốt nhất cho trường hợp sử dụng khác.  Do đó, có vẻ như trong tương lai gần, cơ sở dữ liệu quan hệ sẽ tiếp tục được sử dụng cùng với nhiều kho dữ liệu phi quan hệ—một ý tưởng đôi khi được gọi là *sự tồn tại lâu dài của nhiều ngôn ngữ* \[3\].

**Sự không phù hợp giữa đối tượng và quan hệ** Hầu hết việc phát triển ứng dụng ngày nay được thực hiện bằng các ngôn ngữ lập trình hướng đối tượng, điều này dẫn đến sự chỉ trích phổ biến đối với mô hình dữ liệu SQL: nếu dữ liệu được lưu trữ trong các bảng quan hệ, thì cần có một lớp dịch khó xử lý giữa các đối tượng trong mã ứng dụng và mô hình cơ sở dữ liệu của bảng, hàng và cột.  Sự ngắt kết nối giữa các mô hình đôi khi được gọi là *trở kháng không khớp*.i Các khung ánh xạ quan hệ đối tượng (ORM) như ActiveRecord và Hibernate giảm số lượng mã soạn sẵn cần thiết cho lớp dịch này, nhưng chúng không thể che giấu hoàn toàn sự khác biệt giữa hai mô hình.

Ví dụ, Hình 2-1 minh họa cách trình bày một bản lý lịch (hồ sơ LinkedIn) trong một lược đồ quan hệ. Toàn bộ hồ sơ có thể được xác định bằng mã định danh duy nhất `user_id`.  Các trường như `first_name` và `last_name` xuất hiện chính xác một lần cho mỗi người dùng, do đó chúng có thể được mô hình hóa dưới dạng các cột trên bảng `users`. Tuy nhiên, hầu hết mọi người đều có nhiều hơn một công việc trong sự nghiệp (các vị trí) của họ và mọi người có thể có số thời gian học tập và số lượng thông tin liên hệ khác nhau. Có mối quan hệ một-nhiều giữa người dùng với các mục này, mối quan hệ này có thể được thể hiện theo nhiều cách khác nhau:

- Trong mô hình SQL truyền thống (trước SQL:1999), cách biểu diễn chuẩn hóa phổ biến nhất là đặt vị trí, trình độ học vấn và thông tin liên hệ trong các bảng riêng biệt, với tham chiếu khóa ngoài đến bảng `users`, như trong Hình 2-1.
- Các phiên bản sau này của tiêu chuẩn SQL đã bổ sung hỗ trợ cho các kiểu dữ liệu có cấu trúc và dữ liệu XML; điều này cho phép dữ liệu có nhiều giá trị được lưu trữ trong một hàng duy nhất, có hỗ trợ truy vấn và lập chỉ mục bên trong các tài liệu đó.  Các tính năng này được hỗ trợ ở các mức độ khác nhau bởi Oracle, IBM DB2, MS SQL Server và Post-greSQL \[6, 7\]. Kiểu dữ liệu JSON cũng được hỗ trợ bởi một số cơ sở dữ liệu, bao gồm IBM DB2, MySQL và PostgreSQL \[8\].
- Tùy chọn thứ ba là mã hóa công việc, trình độ học vấn và thông tin liên hệ dưới dạng tài liệu JSON hoặc XML, lưu trữ nó trên một cột văn bản trong cơ sở dữ liệu và để ứng dụng diễn giải cấu trúc và nội dung của nó. Trong thiết lập này, bạn thường không thể sử dụng cơ sở dữ liệu để truy vấn các giá trị bên trong cột được mã hóa đó.

i. A term borrowed from electronics. Every electric circuit has a certain impedance (resistance to alternating current) on its inputs and outputs. When you connect one circuit’s output to another one’s input, the power transfer across the connection is maximized if the output and input impedances of the two circuits match. An impedance mismatch can lead to signal reflections and other troubles.

![Hình](/img/p053-11.jpg)

*Hình 2-1. Trình bày hồ sơ LinkedIn bằng lược đồ quan hệ. Ảnh của Bill Gates* *do Wikimedia Commons, Ricardo Stuckert, Agência Brasil cung cấp.*

Đối với cấu trúc dữ liệu như sơ yếu lý lịch, phần lớn là một *tài liệu* độc lập, việc trình bày JSON có thể khá phù hợp: xem Ví dụ 2-1.  JSON có sức hấp dẫn là đơn giản hơn nhiều so với XML.  Cơ sở dữ liệu hướng tài liệu như MongoDB \[9\], RethinkDB \[10\], CouchDB \[11\] và Espresso \[12\] hỗ trợ mô hình dữ liệu này.

*Ví dụ 2-1. Trình bày hồ sơ LinkedIn dưới dạng tài liệu JSON*

```
{
  "user_id":     251,
  "first_name":  "Bill",
  "last_name":   "Gates",
  "summary":     "Co-chair of the Bill & Melinda Gates... Active blogger.",
  "region_id":   "us:91",
  "industry_id": 131,
  "photo_url":   "/p/7/000/253/05b/308dd6e.jpg",
```

```
  "positions": [
    {"job_title": "Co-chair", "organization": "Bill & Melinda Gates Foundation"},
    {"job_title": "Co-founder, Chairman", "organization": "Microsoft"}
  ],
  "education": [
    {"school_name": "Harvard University",       "start": 1973, "end": 1975},
    {"school_name": "Lakeside School, Seattle", "start": null, "end": null}
  ],
  "contact_info": {
    "blog":    "http://thegatesnotes.com",
    "twitter": "http://twitter.com/BillGates"
  }
}
```

Một số nhà phát triển cảm thấy rằng mô hình JSON làm giảm sự không khớp trở kháng giữa mã ứng dụng và lớp lưu trữ.  Tuy nhiên, như chúng ta sẽ thấy trong Chương 4, cũng có vấn đề với JSON dưới dạng định dạng mã hóa dữ liệu. Việc thiếu lược đồ thường được coi là một lợi thế;  chúng ta sẽ thảo luận vấn đề này trong “Tính linh hoạt của lược đồ trong mô hình tài liệu” ở trang 39.

Biểu diễn JSON có  *vị trí* tốt hơn so với lược đồ nhiều bảng trong Hình 2-1. Nếu bạn muốn tìm nạp một cấu hình trong ví dụ quan hệ, bạn cần thực hiện nhiều truy vấn (truy vấn từng bảng bằng `user_id`) hoặc thực hiện một phép nối nhiều chiều lộn xộn giữa bảng `users` và các bảng phụ của nó. Trong biểu diễn JSON, tất cả thông tin liên quan đều ở một nơi và chỉ cần một truy vấn là đủ.

Mối quan hệ một-nhiều từ hồ sơ người dùng đến vị trí, lịch sử học vấn và thông tin liên hệ của người dùng ngụ ý cấu trúc cây trong dữ liệu và biểu diễn JSON làm cho cấu trúc cây này trở nên rõ ràng (xem Hình 2-2).

![Hình](/img/p054-12.jpg)

*Hình 2-2. Mối quan hệ một-nhiều tạo thành cấu trúc cây.*

## Mối quan hệ nhiều-một và nhiều-nhiều

Trong Ví dụ 2-1 ở phần trước, `region_id` và `industry_id` được cung cấp dưới dạng ID, không phải dưới dạng chuỗi văn bản thuần túy `"Greater Seattle Area"` và `"Philanthropy"`. Tại sao? Nếu giao diện người dùng có các trường văn bản tự do để nhập khu vực và ngành thì việc lưu trữ chúng dưới dạng chuỗi văn bản thuần túy là điều hợp lý.  Tuy nhiên, có những lợi ích khi có danh sách tiêu chuẩn hóa về các khu vực địa lý và ngành, đồng thời cho phép người dùng chọn từ danh sách thả xuống hoặc trình tự động hoàn thành:

- Phong cách và chính tả nhất quán trên các hồ sơ
- Tránh sự mơ hồ (ví dụ: nếu có nhiều thành phố có cùng tên)
- Dễ cập nhật—tên chỉ được lưu trữ ở một nơi, do đó rất dễ dàng cập nhật trên toàn diện nếu cần thay đổi (ví dụ: thay đổi tên thành phố do các sự kiện chính trị)
- Hỗ trợ bản địa hóa—khi trang web được dịch sang các ngôn ngữ khác, danh sách tiêu chuẩn hóa có thể được bản địa hóa để khu vực và ngành có thể được hiển thị bằng ngôn ngữ của người xem
- Tìm kiếm tốt hơn—ví dụ: tìm kiếm các nhà từ thiện ở bang Washington có thể khớp với hồ sơ này, vì danh sách các khu vực có thể mã hóa sự thật rằng Seattle nằm ở Washington (điều này không rõ ràng trong chuỗi `"Greater Seattle Area"`) Việc bạn lưu trữ ID hay chuỗi văn bản đều là vấn đề trùng lặp. Khi bạn sử dụng ID, thông tin có ý nghĩa đối với con người (chẳng hạn như từ *Từ thiện*) chỉ được lưu trữ ở một nơi và mọi thứ đề cập đến thông tin đó đều sử dụng ID (chỉ có ý nghĩa trong cơ sở dữ liệu). Khi bạn lưu trữ văn bản trực tiếp, bạn đang sao chép thông tin có ý nghĩa với con người trong mọi bản ghi sử dụng nó.

Ưu điểm của việc sử dụng ID là vì nó không có ý nghĩa đối với con người nên nó không bao giờ cần thay đổi: ID có thể giữ nguyên, ngay cả khi thông tin mà nó nhận dạng thay đổi.  Bất cứ điều gì có ý nghĩa đối với con người đều có thể cần phải thay đổi trong tương lai—và nếu thông tin đó bị trùng lặp thì tất cả các bản sao dư thừa cần phải được cập nhật. Điều đó phát sinh chi phí ghi và có nguy cơ không nhất quán (trong đó một số bản sao thông tin được cập nhật nhưng một số khác thì không). Loại bỏ sự trùng lặp như vậy là ý tưởng chính đằng sau việc *chuẩn hóa* trong cơ sở dữ liệu.ii

ii. Literature on the relational model distinguishes several different normal forms, but the distinctions are of little practical interest. As a rule of thumb, if you’re duplicating values that could be stored in just one place, the schema is not normalized.

Các quản trị viên và nhà phát triển cơ sở dữ liệu thích tranh luận về việc chuẩn hóa và phi chuẩn hóa, nhưng hiện tại chúng tôi sẽ tạm dừng phán xét. Trong Phần III của cuốn sách này, chúng ta sẽ quay lại chủ đề này và khám phá những cách có hệ thống để xử lý bộ nhớ đệm, tính không chuẩn hóa và dữ liệu dẫn xuất.

Thật không may, việc chuẩn hóa dữ liệu này đòi hỏi các mối quan hệ *nhiều-một* (nhiều người sống ở một khu vực cụ thể, nhiều người làm việc trong một ngành cụ thể), không phù hợp với mô hình tài liệu. Trong cơ sở dữ liệu quan hệ, việc tham chiếu các hàng trong các bảng khác bằng ID là điều bình thường vì việc nối rất dễ dàng. Trong cơ sở dữ liệu tài liệu, các phép nối không cần thiết đối với cấu trúc cây một-nhiều và khả năng hỗ trợ cho các phép nối thường yếu.iii Nếu bản thân cơ sở dữ liệu không hỗ trợ các phép nối, bạn phải mô phỏng một phép nối trong mã ứng dụng bằng cách thực hiện nhiều truy vấn tới cơ sở dữ liệu. (Trong trường hợp này, danh sách các khu vực và ngành có thể đủ nhỏ và thay đổi chậm để ứng dụng có thể chỉ cần giữ chúng trong bộ nhớ. Tuy nhiên, công việc thực hiện liên kết được chuyển từ cơ sở dữ liệu sang mã ứng dụng.)

Hơn nữa, ngay cả khi phiên bản ban đầu của ứng dụng phù hợp với mô hình tài liệu không có sự tham gia, dữ liệu vẫn có xu hướng được kết nối với nhau nhiều hơn khi các tính năng được thêm vào ứng dụng.  Ví dụ: hãy xem xét một số thay đổi mà chúng ta có thể thực hiện đối với ví dụ về sơ yếu lý lịch:

*Các tổ chức và trường học là các thực thể* Trong phần mô tả trước, `organization` (công ty nơi người dùng làm việc) và `school_name` (nơi họ học) chỉ là những chuỗi.  Có lẽ thay vào đó chúng nên là tài liệu tham khảo cho các thực thể? Sau đó, mỗi tổ chức, trường học hoặc trường đại học có thể có trang web riêng (có logo, nguồn cấp tin tức, v.v.); mỗi bản lý lịch có thể liên kết đến các tổ chức và trường học mà nó đề cập, đồng thời bao gồm logo của họ và các thông tin khác (xem Hình 2-3 để biết ví dụ từ LinkedIn).

*Đề xuất* Giả sử bạn muốn thêm một tính năng mới: một người dùng có thể viết đề xuất cho người dùng khác. Đề xuất được hiển thị trên lý lịch của người dùng được đề xuất, cùng với tên và ảnh của người dùng đưa ra đề xuất. Nếu người giới thiệu cập nhật ảnh của họ thì mọi đề xuất họ viết đều cần phản ánh ảnh mới.  Vì vậy, thư giới thiệu nên có tham chiếu đến hồ sơ của tác giả.

iii. At the time of writing, joins are supported in RethinkDB, not supported in MongoDB, and only sup‐ ported in predeclared views in CouchDB.

![Hình](/img/p057-13.jpg)

*Hình 2-3. Tên công ty không chỉ là một chuỗi mà còn là một liên kết đến thực* *thể công ty. Ảnh chụp màn hình của linkedin.com.*

Hình 2-4 minh họa các tính năng mới này yêu cầu mối quan hệ nhiều-nhiều như thế nào. Dữ liệu trong mỗi hình chữ nhật có dấu chấm có thể được nhóm thành một tài liệu, nhưng các tham chiếu đến tổ chức, trường học và những người dùng khác cần được thể hiện dưới dạng tham chiếu và yêu cầu kết nối khi được truy vấn.

![Hình](/img/p057-14.jpg)

*Hình 2-4. Mở rộng sơ yếu lý lịch bằng mối quan hệ nhiều-nhiều.*

### Cơ sở dữ liệu tài liệu có lặp lại lịch sử không?

Trong khi các mối quan hệ nhiều-nhiều và các phép nối được sử dụng thường xuyên trong cơ sở dữ liệu quan hệ, cơ sở dữ liệu tài liệu và NoSQL đã mở lại cuộc tranh luận về cách thể hiện tốt nhất các mối quan hệ đó trong cơ sở dữ liệu. Cuộc tranh luận này lâu đời hơn nhiều so với NoSQL—trên thực tế, nó bắt nguồn từ những hệ thống cơ sở dữ liệu được vi tính hóa sớm nhất. Cơ sở dữ liệu phổ biến nhất để xử lý dữ liệu kinh doanh trong những năm 1970 là *Hệ thống* *quản lý thông tin* (IMS) của IBM, ban đầu được phát triển để lưu trữ hàng tồn kho trong chương trình không gian Apollo và được phát hành thương mại lần đầu tiên vào năm 1968 \[13\].  Nó vẫn được sử dụng và bảo trì cho đến ngày nay, chạy trên OS/390 trên máy tính lớn của IBM \[14\]. Thiết kế của IMS sử dụng một mô hình dữ liệu khá đơn giản được gọi là  *mô hình* *phân cấp*, có một số điểm tương đồng đáng chú ý với mô hình JSON được sử dụng bởi cơ sở dữ liệu tài liệu \[2\]. Nó biểu diễn tất cả dữ liệu dưới dạng cây bản ghi được lồng trong các bản ghi, giống như cấu trúc JSON trong Hình 2-2.

Giống như cơ sở dữ liệu tài liệu, IMS hoạt động tốt cho các mối quan hệ một-nhiều, nhưng nó làm cho mối quan hệ nhiều-nhiều trở nên khó khăn và nó không hỗ trợ các phép nối.  Các nhà phát triển phải quyết định nên sao chép (không chuẩn hóa) dữ liệu hay giải quyết thủ công các tham chiếu từ bản ghi này sang bản ghi khác.  Những vấn đề này của những năm 1960 và 70 rất giống với những vấn đề mà các nhà phát triển đang gặp phải với cơ sở dữ liệu tài liệu ngày nay \[15\].

Nhiều giải pháp khác nhau đã được đề xuất để giải quyết những hạn chế của mô hình phân cấp. Hai mô hình nổi bật nhất là  *mô hình quan hệ* (đã trở thành SQL và chiếm lĩnh thế giới) và  *mô hình mạng* (ban đầu có lượng người theo dõi lớn nhưng cuối cùng lại chìm vào quên lãng). “Cuộc tranh luận lớn” giữa hai phe này kéo dài gần hết thập niên 1970 \[2\].

Vì vấn đề mà hai mô hình đang giải quyết vẫn còn phù hợp cho đến ngày nay, nên cần phải xem lại cuộc tranh luận này một cách ngắn gọn trong bối cảnh ngày nay.

### Mô hình mạng

Mô hình mạng đã được tiêu chuẩn hóa bởi một ủy ban có tên là Hội nghị về ngôn ngữ hệ thống dữ liệu (CODASYL) và được triển khai bởi một số nhà cung cấp cơ sở dữ liệu khác nhau; nó còn được gọi là *mô hình CODASYL* \[16\].

Mô hình CODASYL là sự tổng quát hóa của mô hình phân cấp.  Trong cấu trúc cây của mô hình phân cấp, mọi bản ghi đều có chính xác một bản ghi gốc; trong mô hình mạng, một bản ghi có thể có nhiều cha. Ví dụ: có thể có một bản ghi cho vùng `"Greater Seattle Area"` và mọi người dùng sống ở vùng đó đều có thể được liên kết với vùng đó. Điều này cho phép mô hình hóa các mối quan hệ nhiều-một và nhiều-nhiều.

Các liên kết giữa các bản ghi trong mô hình mạng không phải là khóa ngoại mà giống con trỏ trong ngôn ngữ lập trình hơn (trong khi vẫn được lưu trữ trên đĩa). Cách duy nhất để truy cập một bản ghi là đi theo đường dẫn từ bản ghi gốc dọc theo các chuỗi liên kết này. Đây được gọi là *đường dẫn truy cập*.

Trong trường hợp đơn giản nhất, đường dẫn truy cập có thể giống như việc duyệt qua một danh sách liên kết: bắt đầu ở đầu danh sách và xem từng bản ghi một cho đến khi bạn tìm thấy bản ghi mình muốn. Nhưng trong thế giới của các mối quan hệ nhiều-nhiều, nhiều đường dẫn khác nhau có thể dẫn đến cùng một bản ghi và một lập trình viên làm việc với mô hình mạng phải theo dõi các đường dẫn truy cập khác nhau này trong đầu họ. Một truy vấn trong CODASYL được thực hiện bằng cách di chuyển con trỏ qua cơ sở dữ liệu bằng cách lặp lại danh sách các bản ghi và theo các đường dẫn truy cập.  Nếu một bản ghi có nhiều bản ghi gốc (tức là nhiều con trỏ đến từ các bản ghi khác), thì mã ứng dụng phải theo dõi tất cả các mối quan hệ khác nhau. Ngay cả các thành viên ủy ban CODASYL cũng thừa nhận rằng điều này giống như điều hướng xung quanh một không gian dữ liệu *n* chiều \[17\]. Mặc dù việc lựa chọn đường dẫn truy cập thủ công có thể tận dụng hiệu quả nhất những khả năng phần cứng rất hạn chế trong những năm 1970 (chẳng hạn như các ổ băng từ, tốc độ tìm kiếm cực kỳ chậm), vấn đề là chúng đã tạo ra mã truy vấn và cập nhật cơ sở dữ liệu phức tạp và không linh hoạt. Với cả mô hình phân cấp và mô hình mạng, nếu bạn không có đường dẫn đến dữ liệu mình muốn thì bạn đang ở trong một tình huống khó khăn.  Bạn có thể thay đổi đường dẫn truy cập, nhưng sau đó bạn phải xem qua rất nhiều mã truy vấn cơ sở dữ liệu viết tay và viết lại để xử lý các đường dẫn truy cập mới. Rất khó để thực hiện các thay đổi đối với mô hình dữ liệu của ứng dụng.

### Mô hình quan hệ

Ngược lại, những gì mô hình quan hệ đã làm là sắp xếp tất cả dữ liệu ở dạng mở: một mối quan hệ (bảng) chỉ đơn giản là một tập hợp các bộ dữ liệu (hàng) và chỉ vậy thôi. Không có cấu trúc lồng nhau như mê cung, không có đường dẫn truy cập phức tạp để theo dõi nếu bạn muốn xem dữ liệu. Bạn có thể đọc bất kỳ hoặc tất cả các hàng trong bảng, chọn những hàng phù hợp với điều kiện tùy ý. Bạn có thể đọc một hàng cụ thể bằng cách chỉ định một số cột làm khóa và khớp với các cột đó.  Bạn có thể chèn một hàng mới vào bất kỳ bảng nào mà không cần lo lắng về mối quan hệ khóa ngoại với và từ các bảng khác.iv Trong cơ sở dữ liệu quan hệ, trình tối ưu hóa truy vấn sẽ tự động quyết định phần nào của truy vấn sẽ thực hiện theo thứ tự nào và sử dụng chỉ mục nào. Những lựa chọn đó thực chất là “đường dẫn truy cập”, nhưng điểm khác biệt lớn là chúng được thực hiện tự động bởi

iv. Foreign key constraints allow you to restrict modifications, but such constraints are not required by the relational model. Even with constraints, joins on foreign keys are performed at query time, whereas in CODASYL, the join was effectively done at insert time.

trình tối ưu hóa truy vấn chứ không phải do nhà phát triển ứng dụng thực hiện, vì vậy chúng ta hiếm khi cần nghĩ đến chúng.

Nếu muốn truy vấn dữ liệu của mình theo những cách mới, bạn chỉ cần khai báo một chỉ mục mới và các truy vấn sẽ tự động sử dụng bất kỳ chỉ mục nào phù hợp nhất. Bạn không cần thay đổi truy vấn của mình để tận dụng chỉ mục mới. (Xem thêm “Ngôn ngữ truy vấn dữ liệu” trên trang 42.) Do đó, mô hình quan hệ giúp việc thêm các tính năng mới vào ứng dụng trở nên dễ dàng hơn nhiều.

Trình tối ưu hóa truy vấn cho cơ sở dữ liệu quan hệ là những công cụ phức tạp và chúng đã tiêu tốn nhiều năm nỗ lực nghiên cứu và phát triển \[18\]. Tuy nhiên, thông tin chi tiết quan trọng về mô hình quan hệ là: bạn chỉ cần xây dựng trình tối ưu hóa truy vấn một lần và sau đó tất cả các ứng dụng sử dụng cơ sở dữ liệu đều có thể hưởng lợi từ nó. Nếu bạn không có trình tối ưu hóa truy vấn, việc mã hóa thủ công các đường dẫn truy cập cho một truy vấn cụ thể sẽ dễ dàng hơn là viết một trình tối ưu hóa cho mục đích chung—nhưng giải pháp cho mục đích chung sẽ chiến thắng về lâu dài.

### So sánh với cơ sở dữ liệu tài liệu

Cơ sở dữ liệu tài liệu được hoàn nguyên về mô hình phân cấp ở một khía cạnh: lưu trữ các bản ghi lồng nhau (mối quan hệ một-nhiều, như `positions`, `education` và `contact_info` trong Hình 2-1) trong bản ghi gốc của chúng thay vì trong một bảng riêng biệt.

Tuy nhiên, khi nói đến việc biểu diễn các mối quan hệ nhiều-một và nhiều-nhiều, cơ sở dữ liệu quan hệ và tài liệu về cơ bản không khác nhau: trong cả hai trường hợp, mục liên quan được tham chiếu bởi một mã định danh duy nhất, được gọi là  *khóa* *ngoại* trong mô hình quan hệ và  *tham chiếu tài liệu* trong mô hình tài liệu \[9\]. Mã định danh đó được giải quyết tại thời điểm đọc bằng cách sử dụng truy vấn nối hoặc theo dõi. Cho đến nay, cơ sở dữ liệu tài liệu vẫn chưa đi theo con đường CODASYL.

## Cơ sở dữ liệu quan hệ và tài liệu ngày nay

Có nhiều điểm khác biệt cần xem xét khi so sánh cơ sở dữ liệu quan hệ với cơ sở dữ liệu tài liệu, bao gồm các đặc tính chịu lỗi của chúng (xem Chương 5) và cách xử lý đồng thời (xem Chương 7). Trong chương này, chúng ta sẽ chỉ tập trung vào sự khác biệt trong mô hình dữ liệu.

Các lập luận chính ủng hộ mô hình dữ liệu tài liệu là tính linh hoạt của lược đồ, hiệu suất tốt hơn do tính cục bộ và đối với một số ứng dụng, nó gần với cấu trúc dữ liệu được ứng dụng sử dụng hơn. Mô hình quan hệ phản ánh bằng cách cung cấp sự hỗ trợ tốt hơn cho các phép nối cũng như các mối quan hệ nhiều-một và nhiều-nhiều.

**Mô hình dữ liệu nào dẫn đến mã ứng dụng đơn giản hơn?**

Nếu dữ liệu trong ứng dụng của bạn có cấu trúc giống như tài liệu (tức là một cây có mối quan hệ một-nhiều, trong đó thường toàn bộ cây được tải cùng một lúc), thì đó có thể là thực sự là một ý tưởng hay khi sử dụng mô hình tài liệu.  Kỹ thuật  *băm nhỏ*— chia một cấu trúc giống như tài liệu thành nhiều bảng (như `positions`, `education` và `contact_info` trong Hình 2-1)—có thể dẫn đến các lược đồ cồng kềnh và mã ứng dụng phức tạp không cần thiết.

Mô hình tài liệu có những hạn chế: ví dụ: bạn không thể tham chiếu trực tiếp đến một mục lồng nhau trong tài liệu mà thay vào đó bạn cần nói điều gì đó như “mục thứ hai trong danh sách vị trí dành cho người dùng 251” (giống như đường dẫn truy cập trong mô hình phân cấp). Tuy nhiên, miễn là các tài liệu không được lồng quá sâu thì đó thường không phải là vấn đề.

Việc hỗ trợ kém cho việc kết nối trong cơ sở dữ liệu tài liệu có thể là vấn đề hoặc không, tùy thuộc vào ứng dụng. Ví dụ: mối quan hệ nhiều-nhiều có thể không bao giờ cần thiết trong ứng dụng phân tích sử dụng cơ sở dữ liệu tài liệu để ghi lại sự kiện nào xảy ra vào thời điểm đó \[19\].

Tuy nhiên, nếu ứng dụng của bạn sử dụng mối quan hệ nhiều-nhiều, mô hình tài liệu sẽ trở nên kém hấp dẫn hơn. Có thể giảm nhu cầu kết nối bằng cách không chuẩn hóa, nhưng sau đó mã ứng dụng cần thực hiện công việc bổ sung để giữ cho dữ liệu không chuẩn hóa nhất quán.  Các phép nối có thể được mô phỏng trong mã ứng dụng bằng cách thực hiện nhiều yêu cầu tới cơ sở dữ liệu, nhưng điều đó cũng làm tăng độ phức tạp của ứng dụng và thường chậm hơn so với phép nối được thực hiện bằng mã chuyên dụng bên trong cơ sở dữ liệu. Trong những trường hợp như vậy, việc sử dụng mô hình tài liệu có thể dẫn đến mã ứng dụng phức tạp hơn đáng kể và hiệu suất kém hơn \[15\]. Nói chung không thể nói mô hình dữ liệu nào dẫn đến mã ứng dụng đơn giản hơn; nó phụ thuộc vào các loại mối quan hệ tồn tại giữa các mục dữ liệu.  Đối với dữ liệu có tính liên kết cao, mô hình tài liệu khó sử dụng, mô hình quan hệ có thể chấp nhận được và mô hình đồ thị (xem “Mô hình dữ liệu giống đồ thị” trên trang 49) là tự nhiên nhất.

**Tính linh hoạt của lược đồ trong mô hình tài liệu** Hầu hết các cơ sở dữ liệu tài liệu và hỗ trợ JSON trong cơ sở dữ liệu quan hệ không thực thi bất kỳ lược đồ nào trên dữ liệu trong tài liệu. Hỗ trợ XML trong cơ sở dữ liệu quan hệ thường đi kèm với xác thực lược đồ tùy chọn. Không có lược đồ có nghĩa là các khóa và giá trị tùy ý có thể được thêm vào tài liệu và khi đọc, khách hàng không có sự đảm bảo nào về những trường mà tài liệu có thể chứa.

Cơ sở dữ liệu tài liệu đôi khi được gọi là  *không có lược đồ*, nhưng điều đó gây hiểu nhầm, vì mã đọc dữ liệu thường giả định một loại cấu trúc nào đó—tức là có một lược đồ ngầm nhưng nó không được cơ sở dữ liệu thực thi \[20\]. Thuật ngữ chính xác hơn là*schema-on-read* (cấu trúc dữ liệu ẩn và chỉ được diễn giải khi dữ liệu được đọc), ngược lại với *schema-on-write* (cách tiếp cận truyền thống của quan hệ cơ sở dữ liệu, trong đó lược đồ rõ ràng và cơ sở dữ liệu đảm bảo tất cả dữ liệu bằng văn bản đều tuân thủ nó) \[21\].

Lược đồ khi đọc tương tự như kiểm tra kiểu động (thời gian chạy) trong các ngôn ngữ lập trình, trong khi lược đồ khi ghi tương tự như kiểm tra kiểu tĩnh (thời gian biên dịch). Giống như những người ủng hộ kiểm tra kiểu tĩnh và động có những cuộc tranh luận lớn về giá trị tương đối của chúng \[22\], việc thực thi các lược đồ trong cơ sở dữ liệu là một chủ đề gây tranh cãi và nói chung không có câu trả lời đúng hay sai.

Sự khác biệt giữa các phương pháp tiếp cận đặc biệt đáng chú ý trong trường hợp ứng dụng muốn thay đổi định dạng dữ liệu của nó. Ví dụ: giả sử bạn hiện đang lưu trữ tên đầy đủ của mỗi người dùng trong một trường và thay vào đó bạn muốn lưu trữ tên và họ riêng biệt \[23\].  Trong cơ sở dữ liệu tài liệu, bạn chỉ cần bắt đầu viết tài liệu mới với các trường mới và có mã trong ứng dụng xử lý trường hợp khi tài liệu cũ được đọc. Ví dụ:

```
if (user && user.name && !user.first_name) {
    // Documents written before Dec 8, 2013 don't have first_name
    user.first_name = user.name.split(" ")[0];
}
```

Mặt khác, trong lược đồ cơ sở dữ liệu “được gõ tĩnh”, bạn thường thực hiện *di* *chuyển* dọc theo các dòng:

```
ALTER TABLE users ADD COLUMN first_name text;
UPDATE users SET first_name = split_part(name, ' ', 1);      -- PostgreSQL
UPDATE users SET first_name = substring_index(name, ' ', 1);      -- MySQL
```

Các thay đổi trong lược đồ có tiếng xấu là chậm và đòi hỏi thời gian ngừng hoạt động. Danh tiếng này không hoàn toàn xứng đáng: hầu hết các hệ thống cơ sở dữ liệu quan hệ đều thực thi câu lệnh `ALTER TABLE` trong vài mili giây.  MySQL là một ngoại lệ đáng chú ý—nó sao chép toàn bộ bảng trên `ALTER TABLE`, điều này có thể dẫn đến thời gian ngừng hoạt động là vài phút hoặc thậm chí hàng giờ khi thay đổi một bảng lớn—mặc dù có nhiều công cụ khác nhau để giải quyết hạn chế này \[24, 25, 26\]. Việc chạy câu lệnh `UPDATE` trên một bảng lớn có thể sẽ bị chậm trên bất kỳ cơ sở dữ liệu nào vì mỗi hàng cần phải được viết lại.  Nếu điều đó không được chấp nhận, ứng dụng có thể để `first_name` được đặt thành mặc định là `NULL` và điền vào lúc đọc, giống như với cơ sở dữ liệu tài liệu.

Cách tiếp cận lược đồ khi đọc sẽ có lợi nếu các mục trong bộ sưu tập không có cùng cấu trúc vì lý do nào đó (tức là dữ liệu không đồng nhất)—ví dụ: vì:

- Có nhiều loại đối tượng khác nhau và việc đặt từng loại đối tượng vào bảng riêng của nó là không thực tế.
- Cấu trúc của dữ liệu được xác định bởi các hệ thống bên ngoài mà bạn không có quyền kiểm soát và có thể thay đổi bất kỳ lúc nào.

Trong những tình huống như thế này, một lược đồ có thể gây hại nhiều hơn là giúp ích và các tài liệu không có lược đồ có thể là một mô hình dữ liệu tự nhiên hơn nhiều. Nhưng trong trường hợp tất cả các bản ghi đều có cùng cấu trúc, lược đồ là một cơ chế hữu ích để ghi lại và thực thi cấu trúc đó.  Chúng ta sẽ thảo luận về các lược đồ và sự phát triển của lược đồ chi tiết hơn trong Chương 4.

**Vị trí dữ liệu cho truy vấn** Một tài liệu thường được lưu trữ dưới dạng một chuỗi liên tục, được mã hóa dưới dạng JSON, XML hoặc biến thể nhị phân của chúng (chẳng hạn như BSON của MongoDB).  Nếu ứng dụng của bạn thường cần truy cập vào toàn bộ tài liệu (ví dụ: để hiển thị tài liệu trên một trang web), *vị trí lưu trữ* này sẽ có lợi thế về hiệu suất. Nếu dữ liệu được chia thành nhiều bảng, như trong Hình 2-1, cần phải tra cứu nhiều chỉ mục để truy xuất tất cả, điều này có thể yêu cầu tìm kiếm đĩa nhiều hơn và mất nhiều thời gian hơn. Lợi thế về địa phương chỉ áp dụng nếu bạn cần nhiều phần tài liệu cùng một lúc.  Cơ sở dữ liệu thường cần tải toàn bộ tài liệu, ngay cả khi bạn chỉ truy cập một phần nhỏ của tài liệu, điều này có thể gây lãng phí đối với các tài liệu lớn.  Khi cập nhật một tài liệu, toàn bộ tài liệu thường cần phải được viết lại—chỉ những sửa đổi không làm thay đổi kích thước được mã hóa của tài liệu mới có thể dễ dàng được thực hiện tại chỗ \[19\].  Vì những lý do này, thông thường bạn nên giữ tài liệu ở mức khá nhỏ và tránh ghi làm tăng kích thước tài liệu \[9\]. Những hạn chế về hiệu suất này làm giảm đáng kể tập hợp các tình huống trong đó cơ sở dữ liệu tài liệu trở nên hữu ích.

Điều đáng nói là ý tưởng nhóm các dữ liệu liên quan lại với nhau theo địa phương không bị giới hạn ở mô hình tài liệu.  Ví dụ: cơ sở dữ liệu Spanner của Google cung cấp các thuộc tính cục bộ giống nhau trong mô hình dữ liệu quan hệ, bằng cách cho phép lược đồ khai báo rằng các hàng của bảng phải được xen kẽ (lồng nhau) trong bảng cha \[27\]. Oracle cũng cho phép điều tương tự, sử dụng tính năng được gọi là *bảng cụm chỉ mục nhiều bảng* \[28\]. Khái niệm *column-family* trong mô hình dữ liệu Bigtable (được sử dụng trong Cassandra và HBase) có mục đích tương tự là quản lý địa phương \[29\].

Chúng ta cũng sẽ tìm hiểu thêm về địa phương ở Chương 3.

### Sự hội tụ của cơ sở dữ liệu tài liệu và quan hệ

Hầu hết các hệ thống cơ sở dữ liệu quan hệ (trừ MySQL) đều hỗ trợ XML từ giữa những năm 2000. Điều này bao gồm các chức năng thực hiện sửa đổi cục bộ đối với tài liệu XML và khả năng lập chỉ mục và truy vấn bên trong tài liệu XML, cho phép các ứng dụng sử dụng các mô hình dữ liệu rất giống với những gì chúng sẽ làm khi sử dụng cơ sở dữ liệu tài liệu.

PostgreSQL kể từ phiên bản 9.3 \[8\], MySQL kể từ phiên bản 5.7 và IBM DB2 kể từ phiên bản 10.5 \[30\] cũng có mức hỗ trợ tương tự cho các tài liệu JSON.  Với sự phổ biến của JSON cho các API web, có khả năng các cơ sở dữ liệu quan hệ khác sẽ tiếp bước họ và bổ sung thêm hỗ trợ JSON.

Về phía cơ sở dữ liệu tài liệu, RethinkDB hỗ trợ các phép nối giống như quan hệ trong ngôn ngữ truy vấn của nó và một số trình điều khiển MongoDB tự động giải quyết các tham chiếu cơ sở dữ liệu (thực hiện một cách hiệu quả phép nối phía máy khách, mặc dù điều này có thể chậm hơn so với phép nối được thực hiện trong cơ sở dữ liệu vì nó yêu cầu các chuyến đi khứ hồi mạng bổ sung và ít được tối ưu hóa hơn).

Có vẻ như cơ sở dữ liệu tài liệu và cơ sở dữ liệu quan hệ ngày càng trở nên giống nhau theo thời gian và đó là một điều tốt: các mô hình dữ liệu bổ sung cho nhau.v Nếu cơ sở dữ liệu có thể xử lý dữ liệu giống tài liệu và cũng thực hiện được các truy vấn quan hệ trên đó, thì các ứng dụng có thể sử dụng kết hợp các tính năng phù hợp nhất với nhu cầu của chúng. Sự kết hợp giữa mô hình quan hệ và tài liệu là một hướng đi tốt cho cơ sở dữ liệu trong tương lai.

## Ngôn ngữ truy vấn dữ liệu

Khi mô hình quan hệ được giới thiệu, nó bao gồm một cách truy vấn dữ liệu mới: SQL là ngôn ngữ truy vấn *khai báo*, trong khi IMS và CODASYL truy vấn cơ sở dữ liệu bằng cách sử dụng mã *mệnh lệnh*. Điều đó có nghĩa là gì?

Nhiều ngôn ngữ lập trình thường được sử dụng là bắt buộc.  Ví dụ: nếu bạn có danh sách các loài động vật, bạn có thể viết một cái gì đó như thế này để chỉ trả về những con cá mập trong danh sách:

```
function getSharks() {
    var sharks = [];
    for (var i = 0; i < animals.length; i++) {
        if (animals[i].family === "Sharks") {
            sharks.push(animals[i]);
        }
    }
    return sharks;
}
```

Trong đại số quan hệ, thay vào đó bạn sẽ viết:

cá mập = σfamily = “Sharks” (động vật)

v. Codd’s original description of the relational model \[1\] actually allowed something quite similar to JSON documents within a relational schema. He called it *nonsimple domains*. The idea was that a value in a row doesn’t have to just be a primitive datatype like a number or a string, but could also be a nested relation (table)—so you can have an arbitrarily nested tree structure as a value, much like the JSON or XML support that was added to SQL over 30 years later.

trong đó σ (chữ cái sigma trong tiếng Hy Lạp) là toán tử lựa chọn, chỉ trả về những con vật phù hợp với điều kiện *gia đình = “Cá mập”*.

Khi SQL được định nghĩa, nó tuân theo cấu trúc của đại số quan hệ khá chặt chẽ:

```
SELECT * FROM animals WHERE family = 'Sharks';
```

Một ngôn ngữ mệnh lệnh yêu cầu máy tính thực hiện một số thao tác nhất định theo một thứ tự nhất định. Bạn có thể tưởng tượng việc bước qua từng dòng mã, đánh giá các điều kiện, cập nhật các biến và quyết định xem có nên lặp lại vòng lặp một lần nữa hay không. Trong ngôn ngữ truy vấn khai báo, như SQL hoặc đại số quan hệ, bạn chỉ cần xác định mẫu dữ liệu bạn muốn—kết quả phải đáp ứng những điều kiện nào và cách bạn muốn dữ liệu được chuyển đổi (ví dụ: sắp xếp, nhóm và tổng hợp)—chứ không phải *làm thế nào* để đạt được mục tiêu đó. Trình tối ưu hóa truy vấn của hệ thống cơ sở dữ liệu tùy thuộc vào việc quyết định chỉ mục nào và phương thức kết hợp nào sẽ sử dụng cũng như thứ tự thực hiện các phần khác nhau của truy vấn.

Ngôn ngữ truy vấn khai báo rất hấp dẫn vì nó thường ngắn gọn hơn và dễ làm việc hơn so với API mệnh lệnh. Nhưng quan trọng hơn, nó cũng ẩn các chi tiết triển khai của công cụ cơ sở dữ liệu, giúp hệ thống cơ sở dữ liệu có thể đưa ra các cải tiến hiệu suất mà không yêu cầu bất kỳ thay đổi nào đối với các truy vấn.

Ví dụ, trong mã mệnh lệnh hiển thị ở đầu phần này, danh sách các loài động vật xuất hiện theo một thứ tự cụ thể.  Nếu cơ sở dữ liệu muốn lấy lại dung lượng đĩa chưa sử dụng ở hậu trường, nó có thể cần phải di chuyển các bản ghi xung quanh, thay đổi thứ tự xuất hiện của các động vật. Cơ sở dữ liệu có thể thực hiện việc đó một cách an toàn mà không làm gián đoạn các truy vấn không? Ví dụ SQL không đảm bảo bất kỳ thứ tự cụ thể nào và do đó, nếu thứ tự thay đổi thì cũng không thành vấn đề.  Nhưng nếu truy vấn được viết dưới dạng mã mệnh lệnh thì cơ sở dữ liệu không bao giờ có thể chắc chắn liệu mã đó có dựa vào thứ tự hay không. Thực tế là SQL bị hạn chế hơn về chức năng khiến cơ sở dữ liệu có nhiều chỗ hơn cho việc tối ưu hóa tự động.

Cuối cùng, các ngôn ngữ khai báo thường có khả năng thực thi song song.  Ngày nay, CPU ngày càng nhanh hơn bằng cách thêm nhiều lõi hơn chứ không phải bằng cách chạy ở tốc độ xung nhịp cao hơn đáng kể so với trước đây \[31\]. Mã bắt buộc rất khó để song song trên nhiều lõi và nhiều máy, bởi vì nó chỉ định các hướng dẫn phải được thực hiện theo một thứ tự cụ thể.  Các ngôn ngữ khai báo có cơ hội thực hiện song song nhanh hơn vì chúng chỉ xác định mẫu kết quả chứ không chỉ định thuật toán được sử dụng để xác định kết quả. Cơ sở dữ liệu có thể tự do sử dụng triển khai song song ngôn ngữ truy vấn, nếu thích hợp \[32\].

**Query Languages for Data** **|** **43**

## Truy vấn khai báo trên web

Ưu điểm của ngôn ngữ truy vấn khai báo không chỉ giới hạn ở cơ sở dữ liệu.  Để minh họa quan điểm này, hãy so sánh các cách tiếp cận khai báo và mệnh lệnh trong một môi trường hoàn toàn khác: trình duyệt web.

Giả sử bạn có một trang web về động vật ở đại dương. Người dùng hiện đang xem trang về cá mập, vì vậy bạn đánh dấu mục điều hướng “Cá mập” như hiện được chọn, như sau:

```
<ul>
    <li class="selected">
        <p>Sharks</p>
        <ul>
            <li>Great White Shark</li>
            <li>Tiger Shark</li>
            <li>Hammerhead Shark</li>
        </ul>
    </li>
    <li>
        <p>Whales</p>
        <ul>
            <li>Blue Whale</li>
            <li>Humpback Whale</li>
            <li>Fin Whale</li>
        </ul>
    </li>
</ul>
```

Mục đã chọn được đánh dấu bằng lớp CSS `"selected"`.

`<p>Sharks</p>`là tiêu đề của trang hiện được chọn.

Bây giờ, giả sử bạn muốn tiêu đề của trang hiện được chọn có nền màu xanh lam để nó được làm nổi bật một cách trực quan. Điều này thật dễ dàng, sử dụng CSS:

```
li.selected > p {
    background-color: blue;
}
```

Ở đây, bộ chọn CSS `li.selected > p` khai báo mẫu của các phần tử mà chúng ta muốn áp dụng kiểu màu xanh lam: cụ thể là tất cả các phần tử `<p>` có phần tử gốc trực tiếp là phần tử `<li>` có lớp CSS là `selected`.  Phần tử `<p>Sharks</p>` trong ví dụ khớp với mẫu này, nhưng `<p>Whales</p>` không khớp vì `<li>` phần tử mẹ của nó thiếu `class="selected"`.

Nếu bạn đang sử dụng XSL thay vì CSS, bạn có thể làm điều gì đó tương tự:

```
<xsl:template match="li[@class='selected']/p">
    <fo:block background-color="blue">
        <xsl:apply-templates/>
    </fo:block>
</xsl:template>
```

Ở đây, biểu thức XPath `li[@class='selected']/p` tương đương với bộ chọn CSS `li.selected > p` trong ví dụ trước. Điểm chung của CSS và XSL là cả hai đều là ngôn ngữ *khai báo* để chỉ định kiểu dáng của tài liệu.

Hãy tưởng tượng cuộc sống sẽ như thế nào nếu bạn phải sử dụng cách tiếp cận mệnh lệnh.  Trong Java- Script, sử dụng API Mô hình đối tượng tài liệu (DOM) cốt lõi, kết quả có thể trông giống như thế này:

```
var liElements = document.getElementsByTagName("li");
for (var i = 0; i < liElements.length; i++) {
    if (liElements[i].className === "selected") {
        var children = liElements[i].childNodes;
        for (var j = 0; j < children.length; j++) {
            var child = children[j];
            if (child.nodeType === Node.ELEMENT_NODE && child.tagName === "P") {
                child.setAttribute("style", "background-color: blue");
            }
        }
    }
}
```

JavaScript này nhất thiết phải đặt phần tử `<p>Sharks</p>` có nền màu xanh lam, nhưng mã này quá tệ. Nó không chỉ dài hơn và khó hiểu hơn so với CSS và XSL tương đương mà còn có một số vấn đề nghiêm trọng:

- Nếu lớp `selected` bị xóa (ví dụ: vì người dùng nhấp vào một trang khác), màu xanh lam sẽ không bị xóa, ngay cả khi mã được chạy lại—và do đó mục sẽ vẫn được đánh dấu cho đến khi toàn bộ trang được tải lại. Với CSS, trình duyệt tự động phát hiện khi quy tắc `li.selected > p` không còn được áp dụng và xóa nền xanh ngay khi lớp `selected` bị xóa.
- Nếu bạn muốn tận dụng API mới, chẳng hạn như `document.getElementsBy` `ClassName("selected")` hoặc thậm chí `document.evaluate()`—có thể cải thiện hiệu suất—bạn phải viết lại mã. Mặt khác, các nhà cung cấp trình duyệt có thể cải thiện hiệu suất của CSS và XPath mà không làm mất đi tính tương thích.

**Query Languages for Data** **|** **45**

Trong trình duyệt web, sử dụng kiểu CSS khai báo sẽ tốt hơn nhiều so với việc thao tác các kiểu một cách bắt buộc trong JavaScript. Tương tự, trong cơ sở dữ liệu, các ngôn ngữ truy vấn khai báo như SQL hóa ra lại tốt hơn nhiều so với các API truy vấn bắt buộc.vi

### Truy vấn MapReduce

*MapReduce* là mô hình lập trình xử lý lượng lớn dữ liệu hàng loạt trên nhiều máy, được phổ biến bởi Google \[33\]. Một dạng MapReduce giới hạn được hỗ trợ bởi một số kho dữ liệu NoSQL, bao gồm MongoDB và CouchDB, như một cơ chế để thực hiện các truy vấn chỉ đọc trên nhiều tài liệu.

MapReduce nói chung được mô tả chi tiết hơn trong Chương 10. Hiện tại, chúng ta sẽ chỉ thảo luận ngắn gọn về việc sử dụng mô hình của MongoDB.

MapReduce không phải là ngôn ngữ truy vấn khai báo hay API truy vấn bắt buộc hoàn toàn, mà ở đâu đó ở giữa: logic của truy vấn được thể hiện bằng các đoạn mã, được khung xử lý gọi lặp đi lặp lại. Nó dựa trên các hàm `map` (còn được gọi là `collect`) và `reduce` (còn được gọi là `fold` hoặc `inject`) tồn tại trong nhiều ngôn ngữ lập trình hàm.

Để đưa ra một ví dụ, hãy tưởng tượng bạn là một nhà sinh vật biển và bạn thêm bản ghi quan sát vào cơ sở dữ liệu của mình mỗi khi bạn nhìn thấy động vật trong đại dương. Bây giờ bạn muốn tạo một báo cáo cho biết bạn đã nhìn thấy bao nhiêu con cá mập mỗi tháng. Trong PostgreSQL bạn có thể diễn đạt truy vấn đó như thế này:

```
SELECT date_trunc('month', observation_timestamp) AS observation_month,
       sum(num_animals) AS total_animals
FROM observations
WHERE family = 'Sharks'
GROUP BY observation_month;
```

Hàm `date_trunc('month', timestamp)` xác định tháng dương lịch chứa `timestamp` và trả về một dấu thời gian khác biểu thị thời điểm bắt đầu của tháng đó. Nói cách khác, nó làm tròn dấu thời gian xuống tháng gần nhất.

Truy vấn này trước tiên lọc các quan sát để chỉ hiển thị các loài trong họ `Sharks`, sau đó nhóm các quan sát theo tháng dương lịch mà chúng xuất hiện và cuối cùng cộng số lượng động vật được nhìn thấy trong tất cả các quan sát trong tháng đó.

Điều tương tự có thể được thể hiện với tính năng MapReduce của MongoDB như sau:

vi. IMS and CODASYL both used imperative query APIs. Applications typically used COBOL code to iterate over records in the database, one record at a time \[2, 16\].

```
db.observations.mapReduce(
    function map() {
        var year  = this.observationTimestamp.getFullYear();
        var month = this.observationTimestamp.getMonth() + 1;
        emit(year + "-" + month, this.numAnimals);
    },
    function reduce(key, values) {
        return Array.sum(values);
    },
    {
        query: { family: "Sharks" },
        out: "monthlySharkReport"
    }
);
```

Bộ lọc chỉ xem xét các loài cá mập có thể được chỉ định một cách khai báo (đây là phần mở rộng dành riêng cho MongoDB cho MapReduce).

Hàm JavaScript `map` được gọi một lần cho mỗi tài liệu khớp với `query`, với `this` được đặt thành đối tượng tài liệu.

Hàm `map` phát ra một khóa (một chuỗi bao gồm năm và tháng, chẳng hạn như `"2013-12"` hoặc `"2014-1"`) và một giá trị (số lượng động vật trong quan sát đó).

Các cặp khóa-giá trị do `map` phát ra được nhóm theo khóa.  Đối với tất cả các cặp khóa-giá trị có cùng khóa (tức là cùng tháng và năm), hàm `reduce` được gọi một lần.

Hàm `reduce` cộng số lượng động vật từ tất cả các quan sát trong một tháng cụ thể.

Đầu ra cuối cùng được ghi vào bộ sưu tập `monthlySharkReport`.

Ví dụ: giả sử bộ sưu tập `observations` chứa hai tài liệu sau:

```
{
    observationTimestamp: Date.parse("Mon, 25 Dec 1995 12:34:56 GMT"),
    family:     "Sharks",
    species:    "Carcharodon carcharias",
    numAnimals: 3
}
{
    observationTimestamp: Date.parse("Tue, 12 Dec 1995 16:17:18 GMT"),
    family:     "Sharks",
    species:    "Carcharias taurus",
    numAnimals: 4
}
```

**Query Languages for Data** **|** **47**

Hàm `map` sẽ được gọi một lần cho mỗi tài liệu, dẫn đến `emit("1995-12", 3)` và `emit("1995-12", 4)`.  Sau đó, hàm `reduce` sẽ được gọi với `reduce("1995-12", [3, 4])`, trả về `7`.

Các chức năng `map` và `reduce` bị hạn chế phần nào về những gì chúng được phép thực hiện. Chúng phải là các hàm *thuần túy*, nghĩa là chúng chỉ sử dụng dữ liệu được truyền cho chúng làm đầu vào, chúng không thể thực hiện các truy vấn cơ sở dữ liệu bổ sung và chúng không được có bất kỳ tác dụng phụ nào. Những hạn chế này cho phép cơ sở dữ liệu chạy các chức năng ở mọi nơi, theo bất kỳ thứ tự nào và chạy lại chúng khi có lỗi. Tuy nhiên, chúng vẫn rất mạnh mẽ: chúng có thể phân tích chuỗi, gọi các hàm thư viện, thực hiện các phép tính và hơn thế nữa. MapReduce là một mô hình lập trình cấp thấp để thực thi phân tán trên một cụm máy. Các ngôn ngữ truy vấn cấp cao hơn như SQL có thể được triển khai dưới dạng một hệ thống các hoạt động MapReduce (xem Chương 10), nhưng cũng có nhiều triển khai SQL phân tán không sử dụng MapReduce. Lưu ý rằng không có gì trong SQL hạn chế nó chạy trên một máy duy nhất và MapReduce không độc quyền trong việc thực thi truy vấn phân tán.

Khả năng sử dụng mã JavaScript ở giữa truy vấn là một tính năng tuyệt vời cho các truy vấn nâng cao, nhưng nó không giới hạn ở MapReduce—một số cơ sở dữ liệu SQL cũng có thể được mở rộng bằng các hàm JavaScript \[34\].

Một vấn đề về khả năng sử dụng với MapReduce là bạn phải viết hai hàm JavaScript được phối hợp cẩn thận, việc này thường khó hơn việc viết một truy vấn duy nhất. Hơn nữa, ngôn ngữ truy vấn khai báo mang lại nhiều cơ hội hơn cho trình tối ưu hóa truy vấn để cải thiện hiệu suất của truy vấn. Vì những lý do này, MongoDB 2.2 đã thêm hỗ trợ cho ngôn ngữ truy vấn khai báo được gọi là *đường dẫn tổng hợp* \[9\]. Trong ngôn ngữ này, truy vấn đếm cá mập tương tự trông như thế này:

```
db.observations.aggregate([
    { $match: { family: "Sharks" } },
    { $group: {
        _id: {
            year:  { $year:  "$observationTimestamp" },
            month: { $month: "$observationTimestamp" }
        },
        totalAnimals: { $sum: "$numAnimals" }
    } }
]);
```

Ngôn ngữ đường dẫn tổng hợp có khả năng diễn đạt tương tự như một tập hợp con của SQL, nhưng nó sử dụng cú pháp dựa trên JSON thay vì cú pháp kiểu câu tiếng Anh của SQL; sự khác biệt có lẽ là vấn đề về hương vị. Ý nghĩa của câu chuyện là một hệ thống NoSQL có thể vô tình phát minh lại SQL, mặc dù được ngụy trang.

### Mô hình dữ liệu giống đồ thị

Chúng ta đã thấy trước đó rằng mối quan hệ nhiều-nhiều là một đặc điểm phân biệt quan trọng giữa các mô hình dữ liệu khác nhau. Nếu ứng dụng của bạn chủ yếu có mối quan hệ một-nhiều (dữ liệu có cấu trúc cây) hoặc không có mối quan hệ nào giữa các bản ghi thì mô hình tài liệu là phù hợp.

Nhưng điều gì sẽ xảy ra nếu mối quan hệ nhiều-nhiều rất phổ biến trong dữ liệu của bạn?  Mô hình quan hệ có thể xử lý các trường hợp đơn giản về mối quan hệ nhiều-nhiều, nhưng khi các kết nối trong dữ liệu của bạn trở nên phức tạp hơn, việc bắt đầu mô hình hóa dữ liệu của bạn dưới dạng biểu đồ sẽ trở nên tự nhiên hơn.

Biểu đồ bao gồm hai loại đối tượng: *đỉnh* (còn được gọi là *nút* hoặc *thực thể*) và *cạnh* (còn được gọi là *mối quan hệ* hoặc *cung*). Nhiều loại dữ liệu có thể được mô hình hóa dưới dạng biểu đồ. Các ví dụ điển hình bao gồm:

*Biểu đồ xã hội* Các đỉnh là con người và các cạnh cho biết những người nào biết nhau.

*Biểu đồ web* Các đỉnh là các trang web và các cạnh biểu thị các liên kết HTML đến các trang khác.

*Mạng lưới đường bộ hoặc đường sắt* Các đỉnh là các điểm giao nhau và các cạnh đại diện cho các con đường hoặc tuyến đường sắt giữa chúng.

Các thuật toán nổi tiếng có thể hoạt động trên các biểu đồ này: ví dụ: hệ thống điều hướng ô tô tìm kiếm đường đi ngắn nhất giữa hai điểm trong mạng lưới đường và PageRank có thể được sử dụng trên biểu đồ web để xác định mức độ phổ biến của trang web và do đó xếp hạng của nó trong kết quả tìm kiếm.

Trong các ví dụ vừa đưa ra, tất cả các đỉnh trong biểu đồ đều biểu thị cùng một loại sự vật (tương ứng là con người, trang web hoặc nút giao thông). Tuy nhiên, đồ thị không bị giới hạn ở những dữ liệu *đồng nhất* như vậy: một công dụng mạnh mẽ không kém của đồ thị là cung cấp một cách nhất quán để lưu trữ các loại đối tượng hoàn toàn khác nhau trong một kho dữ liệu duy nhất.  Ví dụ: Facebook duy trì một biểu đồ duy nhất với nhiều loại đỉnh và cạnh khác nhau: các đỉnh biểu thị con người, địa điểm, sự kiện, lượt đăng ký và nhận xét của người dùng;  các cạnh cho biết những người nào là bạn bè của nhau, việc đăng ký nào diễn ra ở địa điểm nào, ai đã bình luận về bài đăng nào, ai đã tham dự sự kiện nào, v.v. \[35\].

Trong phần này chúng ta sẽ sử dụng ví dụ trong Hình 2-5. Nó có thể được lấy từ mạng xã hội hoặc cơ sở dữ liệu phả hệ: nó hiển thị hai người, Lucy đến từ Idaho và Alain đến từ Beaune, Pháp. Họ đã kết hôn và sống ở London.

![Hình](/img/p072-15.jpg)

*Hình 2-5. Ví dụ về dữ liệu có cấu trúc biểu đồ (hộp biểu thị các đỉnh, mũi tên biểu* *thị các cạnh).*

Có một số cách khác nhau nhưng có liên quan đến nhau để cấu trúc và truy vấn dữ liệu trong biểu đồ.  Trong phần này, chúng ta sẽ thảo luận về mô hình  *biểu đồ thuộc* *tính* (được triển khai bởi Neo4j, Titan và InfiniteGraph) và mô hình  *triple-store* (được triển khai bởi Datomic, AllegroGraph và các mô hình khác).  Chúng ta sẽ xem xét ba ngôn ngữ truy vấn khai báo cho đồ thị: Cypher, SPARQL và Datalog.  Bên cạnh đó, còn có các ngôn ngữ truy vấn đồ thị mệnh lệnh như Gremlin \[36\] và các khung xử lý đồ thị như Pregel (xem Chương 10).

### Biểu đồ thuộc tính

Trong mô hình đồ thị thuộc tính, mỗi đỉnh bao gồm:

- Mã định danh duy nhất
- Một tập hợp các cạnh đi
- Một tập hợp các cạnh đến
- Tập hợp các thuộc tính (cặp khóa-giá trị)

Mỗi cạnh bao gồm:

- Mã định danh duy nhất
- Đỉnh mà cạnh bắt đầu (*đỉnh đuôi*)
- Đỉnh mà cạnh kết thúc (*đỉnh đầu*)
- Một nhãn để mô tả loại mối quan hệ giữa hai đỉnh
- Tập hợp các thuộc tính (cặp khóa-giá trị)

Bạn có thể hình dung một kho lưu trữ đồ thị bao gồm hai bảng quan hệ, một bảng cho các đỉnh và một bảng cho các cạnh, như trong Ví dụ 2-2 (lược đồ này sử dụng kiểu dữ liệu PostgreSQL `json` để lưu trữ các thuộc tính của từng đỉnh hoặc cạnh). Đỉnh đầu và đuôi được lưu trữ cho mỗi cạnh; nếu bạn muốn tập hợp các cạnh vào hoặc ra cho một đỉnh, bạn có thể truy vấn bảng `edges` bằng `head_vertex` hoặc `tail_vertex` tương ứng. *Ví dụ 2-2. Biểu diễn biểu đồ thuộc tính bằng lược đồ quan hệ*

```
CREATE TABLE vertices (
    vertex_id   integer PRIMARY KEY,
    properties  json
);
```

```
CREATE TABLE edges (
    edge_id     integer PRIMARY KEY,
    tail_vertex integer REFERENCES vertices (vertex_id),
    head_vertex integer REFERENCES vertices (vertex_id),
    label       text,
    properties  json
);
```

```
CREATE INDEX edges_tails ON edges (tail_vertex);
CREATE INDEX edges_heads ON edges (head_vertex);
```

Một số khía cạnh quan trọng của mô hình này là:

1. Bất kỳ đỉnh nào cũng có thể có một cạnh nối nó với bất kỳ đỉnh nào khác.  Không có lược đồ nào hạn chế loại sự vật nào có thể hoặc không thể liên kết.
2. Với bất kỳ đỉnh nào, bạn có thể tìm thấy cả cạnh vào và cạnh ra của nó một cách hiệu quả, và do đó *đi ngang* đồ thị—tức là đi theo một đường đi qua một chuỗi các đỉnh—cả tiến và lùi. (Đó là lý do tại sao Ví dụ 2-2 có chỉ mục trên cả hai cột `tail_vertex` và `head_vertex`.)
3. Bằng cách sử dụng các nhãn khác nhau cho các loại mối quan hệ khác nhau, bạn có thể lưu trữ nhiều loại thông tin khác nhau trong một biểu đồ trong khi vẫn duy trì mô hình dữ liệu rõ ràng.

Những tính năng này mang lại cho đồ thị tính linh hoạt cao trong việc lập mô hình dữ liệu, như được minh họa trong Hình 2-5.  Hình này cho thấy một số điều khó thể hiện trong một lược đồ quan hệ truyền thống, chẳng hạn như các loại cấu trúc khu vực khác nhau ở các quốc gia khác nhau (Pháp có *các tỉnh* và *các vùng*, trong khi Hoa Kỳ có *các quận* và *bang*), những đặc điểm lịch sử chẳng hạn như một quốc gia trong một quốc gia (bây giờ bỏ qua các sự phức tạp của các quốc gia và quốc gia có chủ quyền) và mức độ chi tiết khác nhau của dữ liệu (nơi cư trú hiện tại của Lucy được chỉ định là một thành phố, trong khi nơi sinh của cô chỉ được chỉ định ở cấp tiểu bang).

Bạn có thể tưởng tượng việc mở rộng biểu đồ để bao gồm nhiều thông tin thực tế khác về Lucy và Alain hoặc những người khác. Ví dụ: bạn có thể sử dụng nó để chỉ ra bất kỳ chứng dị ứng thực phẩm nào mà họ mắc phải (bằng cách giới thiệu một đỉnh cho mỗi chất gây dị ứng và một cạnh giữa một người và một chất gây dị ứng để biểu thị tình trạng dị ứng) và liên kết các chất gây dị ứng với một tập hợp các đỉnh cho biết loại thực phẩm nào chứa chất nào.  Sau đó, bạn có thể viết một truy vấn để tìm hiểu xem mỗi người ăn gì là an toàn. Đồ thị rất tốt cho khả năng phát triển: khi bạn thêm các tính năng vào ứng dụng của mình, đồ thị có thể dễ dàng được mở rộng để phù hợp với những thay đổi trong cấu trúc dữ liệu của ứng dụng.

### Ngôn ngữ truy vấn Cypher

*Cypher* là ngôn ngữ truy vấn khai báo cho đồ thị thuộc tính, được tạo cho cơ sở dữ liệu đồ thị Neo4j \[37\]. (Nó được đặt theo tên một nhân vật trong phim *Ma trận* và không liên quan đến mật mã trong mật mã \[38\].)

Ví dụ 2-3 hiển thị truy vấn Cypher để chèn phần bên trái của Hình 2-5 vào cơ sở dữ liệu đồ thị.  Phần còn lại của biểu đồ có thể được thêm vào tương tự và được bỏ qua để dễ đọc. Mỗi đỉnh được đặt một tên tượng trưng như `USA` hoặc `Idaho` và các phần khác của truy vấn có thể sử dụng các tên đó để tạo các cạnh giữa các đỉnh bằng cách sử dụng ký hiệu mũi tên: `(Idaho) -[:WITHIN]-> (USA)` tạo một cạnh có nhãn `WITHIN`, với `Idaho` làm nút đuôi và `USA` làm nút đầu.

*Ví dụ 2-3. Một tập hợp con dữ liệu trong Hình 2-5, được biểu thị dưới dạng truy vấn Cypher*

```
CREATE
  (NAmerica:Location {name:'North America', type:'continent'}),
  (USA:Location      {name:'United States', type:'country'  }),
  (Idaho:Location    {name:'Idaho',         type:'state'    }),
  (Lucy:Person       {name:'Lucy' }),
  (Idaho) -[:WITHIN]->  (USA)  -[:WITHIN]-> (NAmerica),
  (Lucy)  -[:BORN_IN]-> (Idaho)
```

Khi tất cả các đỉnh và cạnh của Hình 2-5 được thêm vào cơ sở dữ liệu, chúng ta có thể bắt đầu đặt những câu hỏi thú vị: ví dụ: *tìm tên của tất cả những người đã di cư* *từ Hoa Kỳ đến Châu Âu*. Nói chính xác hơn, ở đây chúng tôi muốn tìm tất cả các đỉnh có cạnh `BORN_IN` đến một vị trí trong Hoa Kỳ và cũng có cạnh `LIVING_IN` cho một vị trí trong Châu Âu và trả về thuộc tính `name` của từng đỉnh đó.

Ví dụ 2-4 cho thấy cách diễn đạt truy vấn đó trong Cypher. Ký hiệu mũi tên tương tự được sử dụng trong mệnh đề `MATCH` để tìm các mẫu trong biểu đồ: `(person) -[:BORN_IN]-> ()`

khớp với hai đỉnh bất kỳ có liên quan với nhau bằng cạnh có nhãn `BORN_IN`. Đỉnh đuôi của cạnh đó được liên kết với biến `person`, còn đỉnh đầu không được đặt tên.

*Ví dụ 2-4. Truy vấn Cypher để tìm những người di cư từ Mỹ sang Châu Âu*

```
MATCH
  (person) -[:BORN_IN]->  () -[:WITHIN*0..]-> (us:Location {name:'United States'}),
  (person) -[:LIVES_IN]-> () -[:WITHIN*0..]-> (eu:Location {name:'Europe'})
RETURN person.name
```

Truy vấn có thể được đọc như sau:

Tìm bất kỳ đỉnh nào (gọi nó là `person`) thỏa mãn *cả hai* điều kiện sau:

1. `person` có cạnh `BORN_IN` đi ra một đỉnh nào đó. Từ đỉnh đó, bạn có thể đi theo một chuỗi các cạnh `WITHIN` đi ra cho đến khi cuối cùng bạn đạt đến đỉnh thuộc loại `Location`, có thuộc tính `name` bằng `"United States"`.
2. Đỉnh `person` đó cũng có cạnh `LIVES_IN` hướng ra ngoài.  Đi theo cạnh đó và sau đó là một chuỗi các cạnh `WITHIN` đi ra, cuối cùng bạn đạt đến một đỉnh thuộc loại `Location`, có thuộc tính `name` bằng `"Europe"`.

Đối với mỗi đỉnh `person` như vậy, hãy trả về thuộc tính `name`.

Có một số cách có thể thực hiện truy vấn.  Mô tả được đưa ra ở đây gợi ý rằng bạn nên bắt đầu bằng cách quét tất cả những người trong cơ sở dữ liệu, kiểm tra nơi sinh và nơi cư trú của mỗi người và chỉ trả về những người đáp ứng tiêu chí.

Nhưng tương tự, bạn có thể bắt đầu với hai đỉnh `Location` và làm ngược lại. Nếu có chỉ mục trên thuộc tính `name`, bạn có thể tìm thấy hai đỉnh đại diện cho Hoa Kỳ và Châu Âu một cách hiệu quả. Sau đó, bạn có thể tiến hành tìm tất cả các vị trí (tiểu bang, vùng, thành phố, v.v.) ở Hoa Kỳ và Châu Âu tương ứng bằng cách đi theo tất cả các cạnh `WITHIN` đến.  Cuối cùng, bạn có thể tìm kiếm những người có thể được tìm thấy thông qua cạnh `BORN_IN` hoặc `LIVES_IN` đến tại một trong các đỉnh vị trí.

Như thông thường đối với ngôn ngữ truy vấn khai báo, bạn không cần chỉ định chi tiết thực thi như vậy khi viết truy vấn: trình tối ưu hóa truy vấn tự động chọn chiến lược được dự đoán là hiệu quả nhất, do đó bạn có thể tiếp tục viết phần còn lại của ứng dụng.

### Truy vấn đồ thị trong SQL

Ví dụ 2-2 gợi ý rằng dữ liệu đồ thị có thể được biểu diễn trong cơ sở dữ liệu quan hệ. Nhưng nếu chúng ta đặt dữ liệu biểu đồ trong một cấu trúc quan hệ, chúng ta có thể truy vấn nó bằng SQL không? Câu trả lời là có nhưng có đôi chút khó khăn. Trong cơ sở dữ liệu quan hệ, bạn thường biết trước những kết nối nào bạn cần trong truy vấn của mình. Trong truy vấn đồ thị, bạn có thể cần phải đi qua một số cạnh khác nhau trước khi bạn tìm thấy đỉnh mà bạn đang tìm kiếm— nghĩa là, số lượng đường nối không cố định trước.

Trong ví dụ của chúng tôi, điều đó xảy ra trong quy tắc `() -[:WITHIN*0..]-> ()` trong truy vấn Cypher. Cạnh `LIVES_IN` của một người có thể trỏ đến bất kỳ loại vị trí nào: đường phố, thành phố, quận, vùng, tiểu bang, v.v. Thành phố có thể là `WITHIN` một vùng, một vùng `WITHIN` một tiểu bang, một tiểu bang `WITHIN` một quốc gia, v.v. Cạnh `LIVES_IN` có thể trỏ trực tiếp vào đỉnh vị trí mà bạn đang tìm kiếm hoặc có thể bị loại bỏ một số cấp trong hệ thống phân cấp vị trí. Trong Cypher, `:WITHIN*0..` diễn đạt điều đó rất chính xác: nó có nghĩa là “đi theo một cạnh `WITHIN`, không hoặc nhiều lần”. Nó giống như toán tử `*` trong biểu thức chính quy. Kể từ SQL:1999, ý tưởng về các đường dẫn truyền tải có độ dài thay đổi trong một truy vấn có thể được thể hiện bằng cách sử dụng cái gọi là  *biểu thức bảng chung đệ* *quy* (cú pháp `WITH` `RECURSIVE`). Ví dụ 2-5 hiển thị cùng một truy vấn—tìm tên của những người di cư từ Hoa Kỳ đến Châu Âu—được thể hiện bằng SQL bằng cách sử dụng kỹ thuật này (được hỗ trợ trong PostgreSQL, IBM DB2, Oracle và SQL Server).  Tuy nhiên, cú pháp rất vụng về so với Cypher.

*Ví dụ 2-5. Truy vấn tương tự như Ví dụ 2-4, được biểu thị bằng SQL bằng* *cách sử dụng các biểu thức bảng chung đệ quy*

```
WITH RECURSIVE
```

```
  -- in_usa is the set of vertex IDs of all locations within the United States
  in_usa(vertex_id) AS (
      SELECT vertex_id FROM vertices WHERE properties->>'name' = 'United States'
    UNION
      SELECT edges.tail_vertex FROM edges
        JOIN in_usa ON edges.head_vertex = in_usa.vertex_id
        WHERE edges.label = 'within'
  ),
```

```
  -- in_europe is the set of vertex IDs of all locations within Europe
  in_europe(vertex_id) AS (
      SELECT vertex_id FROM vertices WHERE properties->>'name' = 'Europe'
    UNION
      SELECT edges.tail_vertex FROM edges
        JOIN in_europe ON edges.head_vertex = in_europe.vertex_id
        WHERE edges.label = 'within'
  ),
```

```
  -- born_in_usa is the set of vertex IDs of all people born in the US
  born_in_usa(vertex_id) AS (
    SELECT edges.tail_vertex FROM edges
      JOIN in_usa ON edges.head_vertex = in_usa.vertex_id
      WHERE edges.label = 'born_in'
  ),
```

```
  -- lives_in_europe is the set of vertex IDs of all people living in Europe
  lives_in_europe(vertex_id) AS (
    SELECT edges.tail_vertex FROM edges
      JOIN in_europe ON edges.head_vertex = in_europe.vertex_id
      WHERE edges.label = 'lives_in'
  )
```

```
SELECT vertices.properties->>'name'
FROM vertices
-- join to find those people who were both born in the US *and* live in Europe
JOIN born_in_usa     ON vertices.vertex_id = born_in_usa.vertex_id
JOIN lives_in_europe ON vertices.vertex_id = lives_in_europe.vertex_id;
```

Trước tiên, hãy tìm đỉnh có thuộc tính `name` có giá trị `"United States"` và biến nó thành phần tử đầu tiên của tập hợp các đỉnh `in_usa`.

Đi theo tất cả các cạnh `within` đến từ các đỉnh trong tập hợp `in_usa` và thêm chúng vào cùng một tập hợp cho đến khi tất cả các cạnh `within` đến đã được truy cập. Thực hiện tương tự, bắt đầu từ đỉnh có thuộc tính `name` có giá trị `"Europe"` và xây dựng tập hợp các đỉnh `in_europe`.

Đối với mỗi đỉnh trong tập hợp `in_usa`, hãy đi theo các cạnh `born_in` đến để tìm những người sinh ra ở một nơi nào đó trong Hoa Kỳ.

Tương tự, với mỗi đỉnh trong tập `in_europe`, hãy đi theo các cạnh `lives_in` đến để tìm những người sống ở Châu Âu.

Cuối cùng, hãy kết nối nhóm người sinh ra ở Hoa Kỳ với nhóm người sống ở Châu Âu bằng cách tham gia cùng họ.

Nếu cùng một truy vấn có thể được viết thành 4 dòng trong một ngôn ngữ truy vấn nhưng yêu cầu 29 dòng trong ngôn ngữ truy vấn khác, điều đó chỉ cho thấy rằng các mô hình dữ liệu khác nhau được thiết kế để đáp ứng các trường hợp sử dụng khác nhau. Điều quan trọng là chọn mô hình dữ liệu phù hợp với ứng dụng của bạn.

### Ba cửa hàng và SPARQL

Mô hình ba cửa hàng hầu hết tương đương với mô hình biểu đồ thuộc tính, sử dụng các từ khác nhau để mô tả cùng một ý tưởng.  Tuy nhiên, điều này đáng để thảo luận vì có nhiều công cụ và ngôn ngữ khác nhau dành cho ba cửa hàng có thể là những bổ sung có giá trị cho hộp công cụ của bạn để xây dựng ứng dụng.

Trong triple-store, tất cả thông tin được lưu trữ dưới dạng các câu lệnh gồm ba phần rất đơn giản: (*chủ đề*, *vị ngữ*, *đối tượng*). Ví dụ: trong bộ ba (*Jim*, *likes*, *bananas*), *Jim* là chủ ngữ, *likes* là vị ngữ (động từ) và *bananas* là tân ngữ.

Chủ ngữ của bộ ba tương đương với một đỉnh của đồ thị. Đối tượng là một trong hai thứ:

1. Một giá trị trong kiểu dữ liệu nguyên thủy, chẳng hạn như một chuỗi hoặc một số. Trong trường hợp đó, vị ngữ và đối tượng của bộ ba tương đương với khóa và giá trị của một thuộc tính trên đỉnh chủ đề. Ví dụ: (*lucy*, *age*, *33*) giống như một đỉnh `lucy` có các thuộc tính `{"age":33}`.
2. Một đỉnh khác trong đồ thị. Trong trường hợp đó, vị ngữ là một cạnh trong biểu đồ, chủ ngữ là đỉnh đuôi và đối tượng là đỉnh đầu.  Ví dụ: trong (*lucy*,  *MarriedTo*, *alain*) chủ ngữ và tân ngữ  *lucy* và  *alain* đều là các đỉnh và vị từ *marriedTo* là nhãn của cạnh nối chúng.

Ví dụ 2-6 hiển thị dữ liệu giống như trong Ví dụ 2-3, được viết dưới dạng bộ ba ở định dạng có tên là *Turtle*, một tập hợp con của *Ký hiệu3* (*N3*) \[39\].

*Ví dụ 2-6. Một tập hợp con của dữ liệu trong Hình 2-5, được biểu thị dưới dạng bộ ba Rùa*

```
@prefix : <urn:example:>.
_:lucy     a       :Person.
_:lucy     :name   "Lucy".
_:lucy     :bornIn _:idaho.
_:idaho    a       :Location.
_:idaho    :name   "Idaho".
_:idaho    :type   "state".
_:idaho    :within _:usa.
_:usa      a       :Location.
_:usa      :name   "United States".
_:usa      :type   "country".
_:usa      :within _:namerica.
_:namerica a       :Location.
_:namerica :name   "North America".
_:namerica :type   "continent".
```

Trong ví dụ này, các đỉnh của đồ thị được viết là `_:``someName`.  Tên này không có ý nghĩa gì bên ngoài tệp này; nó chỉ tồn tại bởi vì nếu không thì chúng ta sẽ không biết bộ ba nào đề cập đến cùng một đỉnh.  Khi vị từ biểu thị một cạnh, đối tượng đó là một đỉnh, như trong `_:idaho :within _:usa`. Khi vị từ là một thuộc tính thì đối tượng đó là một chuỗi ký tự, như trong `_:usa :name "United States"`.

Việc lặp đi lặp lại cùng một chủ đề khá lặp đi lặp lại, nhưng may mắn thay, bạn có thể sử dụng dấu chấm phẩy để nói nhiều điều về cùng một chủ đề. Điều này làm cho định dạng Turtle khá đẹp và dễ đọc: xem Ví dụ 2-7.

*Ví dụ 2-7. Cách viết dữ liệu ngắn gọn hơn trong Ví dụ 2-6*

```
@prefix : <urn:example:>.
_:lucy     a :Person;   :name "Lucy";          :bornIn _:idaho.
_:idaho    a :Location; :name "Idaho";         :type "state";   :within _:usa.
_:usa      a :Location; :name "United States"; :type "country"; :within _:namerica.
_:namerica a :Location; :name "North America"; :type "continent".
```

**Web ngữ nghĩa** Nếu bạn đọc thêm về triple-store, bạn có thể bị cuốn vào một loạt các bài viết viết về *web ngữ nghĩa*. Mô hình dữ liệu triple-store hoàn toàn độc lập với web ngữ nghĩa—ví dụ, Datomic \[40\] là một triple-store không tuyên bố có liên quan gì đến nó.vii Nhưng vì cả hai đều có mối liên hệ chặt chẽ với nhau trong suy nghĩ của nhiều người nên chúng ta nên thảo luận ngắn gọn về chúng.

Về cơ bản, web ngữ nghĩa là một ý tưởng đơn giản và hợp lý: các trang web đã xuất bản thông tin dưới dạng văn bản và hình ảnh cho con người đọc, vậy tại sao họ không xuất bản thông tin dưới dạng dữ liệu mà máy tính có thể đọc được?   *Khung mô tả tài* *nguyên* (RDF) \[41\] được thiết kế như một cơ chế để các trang web khác nhau xuất bản dữ liệu theo định dạng nhất quán, cho phép dữ liệu từ các trang web khác nhau được tự động kết hợp thành một *web dữ liệu*—một loại “cơ sở dữ liệu về mọi thứ” trên toàn Internet.

Thật không may, web ngữ nghĩa đã được thổi phồng quá mức vào đầu những năm 2000 nhưng cho đến nay vẫn chưa có dấu hiệu nào được hiện thực hóa trong thực tế, điều này khiến nhiều người hoài nghi về nó.  Nó cũng phải chịu đựng vô số từ viết tắt, các đề xuất tiêu chuẩn quá phức tạp và sự kiêu ngạo đến chóng mặt.

Tuy nhiên, nếu bạn nhìn qua những thất bại đó, thì cũng có rất nhiều thành quả tốt đã đạt được từ dự án web ngữ nghĩa. Bộ ba có thể là mô hình dữ liệu nội bộ tốt cho các ứng dụng, ngay cả khi bạn không quan tâm đến việc xuất bản dữ liệu RDF trên web ngữ nghĩa.

**Mô hình dữ liệu RDF** Ngôn ngữ Turtle mà chúng tôi sử dụng trong Ví dụ 2-7 là định dạng mà con người có thể đọc được đối với dữ liệu RDF. Đôi khi RDF cũng được viết bằng định dạng XML, thực hiện điều tương tự một cách chi tiết hơn—xem Ví dụ 2-8. Turtle/N3 được ưa chuộng hơn vì nó dễ nhìn hơn nhiều và các công cụ như Apache Jena \[42\] có thể tự động chuyển đổi giữa các định dạng RDF khác nhau nếu cần.

vii. Technically, Datomic uses 5-tuples rather than triples; the two additional fields are metadata for version‐ ing.

*Ví dụ 2-8. Dữ liệu của Ví dụ 2-7, được biểu thị bằng cú pháp RDF/XML*

```
<rdf:RDF xmlns="urn:example:"
    xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
```

```
  <Location rdf:nodeID="idaho">
    <name>Idaho</name>
    <type>state</type>
    <within>
      <Location rdf:nodeID="usa">
        <name>United States</name>
        <type>country</type>
        <within>
          <Location rdf:nodeID="namerica">
            <name>North America</name>
            <type>continent</type>
          </Location>
        </within>
      </Location>
    </within>
  </Location>
```

```
  <Person rdf:nodeID="lucy">
    <name>Lucy</name>
    <bornIn rdf:nodeID="idaho"/>
  </Person>
</rdf:RDF>
```

RDF có một số điểm đặc biệt do nó được thiết kế để trao đổi dữ liệu trên toàn Internet. Chủ ngữ, vị ngữ và tân ngữ của bộ ba thường là các URI. Ví dụ: một vị từ có thể là một URI như `<http://my-company.com/namespace#within>` hoặc `<http://my-company.com/namespace#lives_in>`, thay vì chỉ là `WITHIN` hoặc `LIVES_IN`.  Lý do đằng sau thiết kế này là bạn sẽ có thể kết hợp dữ liệu của mình với dữ liệu của người khác và nếu họ gắn một ý nghĩa khác cho từ `within` hoặc `lives_in`, bạn sẽ không gặp xung đột vì các vị từ của họ thực sự là `<http://other.org/foo#within>` và `<http://other.org/foo#lives_in>`.

URL `<http://my-company.com/namespace>` không nhất thiết phải phân giải thành bất kỳ thứ gì—theo quan điểm của RDF, nó chỉ đơn giản là một không gian tên. Để tránh nhầm lẫn có thể xảy ra với `http://` URL, các ví dụ trong phần này sử dụng các URI không thể phân giải như `urn:example:within`. May mắn thay, bạn chỉ có thể chỉ định tiền tố này một lần ở đầu tệp và sau đó quên nó đi.

**Ngôn ngữ truy vấn SPARQL** *SPARQL* là ngôn ngữ truy vấn dành cho ba cửa hàng sử dụng mô hình dữ liệu RDF \[43\]. (Nó là từ viết tắt của *Giao thức SPARQL và Ngôn ngữ truy vấn RDF*, được phát âm là "lấp lánh.") Nó có trước Cypher và vì tính năng khớp mẫu của Cypher được mượn từ SPARQL nên chúng trông khá giống nhau \[37\].

Truy vấn tương tự như trước—tìm những người đã chuyển từ Hoa Kỳ sang Châu Âu— thậm chí còn ngắn gọn hơn trong SPARQL so với trong Cypher (xem Ví dụ 2-9). *Ví dụ 2-9. Truy vấn tương tự như Ví dụ 2-4, được biểu thị bằng SPARQL*

```
PREFIX : <urn:example:>
```

```
SELECT ?personName WHERE {
  ?person :name ?personName.
  ?person :bornIn  / :within* / :name "United States".
  ?person :livesIn / :within* / :name "Europe".
}
```

Cấu trúc rất giống nhau. Hai biểu thức sau đây là tương đương (các biến bắt đầu bằng dấu chấm hỏi trong SPARQL):

```
(person) -[:BORN_IN]-> () -[:WITHIN*0..]-> (location)   # Cypher
```

```
?person :bornIn / :within* ?location.                   # SPARQL
```

Bởi vì RDF không phân biệt giữa các thuộc tính và các cạnh mà chỉ sử dụng các vị từ cho cả hai, nên bạn có thể sử dụng cùng một cú pháp để so khớp các thuộc tính. Trong biểu thức sau, biến `usa` được liên kết với bất kỳ đỉnh nào có thuộc tính `name` có giá trị là chuỗi `"United States"`:

```
(usa {name:'United States'})   # Cypher
```

```
?usa :name "United States".    # SPARQL
```

SPARQL là một ngôn ngữ truy vấn hay—ngay cả khi web ngữ nghĩa không bao giờ xuất hiện, nó có thể là một công cụ mạnh mẽ để các ứng dụng sử dụng nội bộ.

## Cơ sở dữ liệu đồ thị so với mô hình mạng

Trong “Lịch sử lặp lại cơ sở dữ liệu tài liệu?”  ở trang 36 chúng ta đã thảo luận về cách CODASYL và mô hình quan hệ cạnh tranh với nhau để giải quyết vấn đề về mối quan hệ nhiều-nhiều trong IMS. Thoạt nhìn, mô hình mạng của CODASYL trông giống mô hình đồ thị.  Cơ sở dữ liệu đồ thị có phải là sự xuất hiện thứ hai của CODASYL được ngụy trang không?

Không. Chúng khác nhau ở một số điểm quan trọng:

- Trong CODASYL, cơ sở dữ liệu có một lược đồ chỉ định loại bản ghi nào có thể được lồng trong loại bản ghi nào khác.  Trong cơ sở dữ liệu đồ thị, không có hạn chế nào như vậy: bất kỳ đỉnh nào cũng có thể có cạnh với bất kỳ đỉnh nào khác.  Điều này mang lại sự linh hoạt cao hơn nhiều cho các ứng dụng để thích ứng với các yêu cầu thay đổi.
- Trong CODASYL, cách duy nhất để tiếp cận một bản ghi cụ thể là đi qua một trong các đường dẫn truy cập tới nó. Trong cơ sở dữ liệu đồ thị, bạn có thể tham chiếu trực tiếp đến bất kỳ đỉnh nào bằng ID duy nhất của nó hoặc bạn có thể sử dụng chỉ mục để tìm các đỉnh có giá trị cụ thể.
- Trong CODASYL, các bản ghi con của một bản ghi là một tập hợp có thứ tự, do đó cơ sở dữ liệu phải duy trì thứ tự đó (gây hậu quả cho cách bố trí lưu trữ) và các ứng dụng chèn bản ghi mới vào cơ sở dữ liệu phải lo lắng về vị trí của các bản ghi mới trong các bộ này. Trong cơ sở dữ liệu đồ thị, các đỉnh và cạnh không được sắp xếp theo thứ tự (bạn chỉ có thể sắp xếp kết quả khi thực hiện truy vấn).
- Trong CODASYL, tất cả các truy vấn đều mang tính bắt buộc, khó viết và dễ bị hỏng do những thay đổi trong lược đồ.  Trong cơ sở dữ liệu đồ thị, bạn có thể viết quá trình truyền tải của mình bằng mã bắt buộc nếu muốn, nhưng hầu hết các cơ sở dữ liệu đồ thị cũng hỗ trợ các ngôn ngữ truy vấn khai báo, cấp cao như Cypher hoặc SPARQL.

## Nền tảng: Datalog

*Datalog* là ngôn ngữ cũ hơn nhiều so với SPARQL hoặc Cypher, đã được nghiên cứu rộng rãi bởi các học giả trong những năm 1980 \[44, 45, 46\]. Nó ít được biết đến hơn trong số các kỹ sư phần mềm, nhưng nó vẫn quan trọng vì nó cung cấp nền tảng mà các ngôn ngữ truy vấn sau này xây dựng dựa trên đó.

Trong thực tế, Datalog được sử dụng trong một số hệ thống dữ liệu: ví dụ: đó là ngôn ngữ truy vấn của Datomic \[40\] và Cascalog \[47\] là một triển khai Datalog để truy vấn các tập dữ liệu lớn trong Hadoop.viii

viii. Datomic and Cascalog use a Clojure S-expression syntax for Datalog. In the following examples we use a Prolog syntax, which is a little easier to read, but this makes no functional difference.

Mô hình dữ liệu của Datalog tương tự như mô hình triple-store, khái quát hóa một chút. Thay vì viết bộ ba dưới dạng (*chủ ngữ*, *vị*, *tân ngữ*), chúng ta viết nó dưới dạng *vị ngữ*(*chủ ngữ*, *tân ngữ*). Ví dụ 2-10 cho thấy cách ghi dữ liệu từ ví dụ của chúng tôi trong Datalog.

*Ví dụ 2-10. Một tập hợp con của dữ liệu trong Hình 2-5, được biểu thị dưới dạng dữ kiện Datalog*

```
name(namerica, 'North America').
type(namerica, continent).
```

```
name(usa, 'United States').
type(usa, country).
within(usa, namerica).
```

```
name(idaho, 'Idaho').
type(idaho, state).
within(idaho, usa).
```

```
name(lucy, 'Lucy').
born_in(lucy, idaho).
```

Bây giờ chúng ta đã xác định được dữ liệu, chúng ta có thể viết truy vấn tương tự như trước, như trong Ví dụ 2-11. Nó trông hơi khác so với tương đương trong Cypher hoặc SPARQL, nhưng đừng để điều đó làm bạn thất vọng.  Datalog là một tập hợp con của Prolog mà bạn có thể đã từng thấy trước đây nếu học về khoa học máy tính.

*Ví dụ 2-11. Truy vấn tương tự như Ví dụ 2-4, được thể hiện trong Datalog*

```
within_recursive(Location, Name) :- name(Location, Name).     /* Rule 1 */
```

```
within_recursive(Location, Name) :- within(Location, Via),    /* Rule 2 */
                                    within_recursive(Via, Name).
```

```
migrated(Name, BornIn, LivingIn) :- name(Person, Name),       /* Rule 3 */
                                    born_in(Person, BornLoc),
                                    within_recursive(BornLoc, BornIn),
                                    lives_in(Person, LivingLoc),
                                    within_recursive(LivingLoc, LivingIn).
```

```
?- migrated(Who, 'United States', 'Europe').
/* Who = 'Lucy'. */
```

Cypher và SPARQL tham gia ngay với `SELECT`, nhưng Datalog thực hiện từng bước nhỏ. Chúng tôi xác định *quy tắc* cho cơ sở dữ liệu biết về các vị từ mới: ở đây, chúng tôi xác định hai vị từ mới, `within_recursive` và `migrated`. Các vị từ này không phải là bộ ba được lưu trữ trong cơ sở dữ liệu mà thay vào đó chúng được lấy từ dữ liệu hoặc từ các quy tắc khác. Các quy tắc có thể tham chiếu đến các quy tắc khác, giống như các hàm có thể gọi các hàm khác hoặc gọi đệ quy chính chúng.  Như thế này, các truy vấn phức tạp có thể được xây dựng từng phần nhỏ một lần.

Trong quy tắc, các từ bắt đầu bằng chữ in hoa là các biến và các vị từ được so khớp giống như trong Cypher và SPARQL. Ví dụ: `name(Location, Name)` so khớp bộ ba `name(namerica, 'North America')` với các liên kết biến `Location =` `namerica` và `Name = 'North America'`.

Một quy tắc sẽ được áp dụng nếu hệ thống có thể tìm thấy kết quả khớp cho các vị từ *tất cả* ở phía bên phải của toán tử `:-`.  Khi áp dụng quy tắc, có vẻ như phía bên trái của `:-` đã được thêm vào cơ sở dữ liệu (với các biến được thay thế bằng các giá trị mà chúng khớp). Do đó, một cách có thể áp dụng các quy tắc là:

1. `name(namerica, 'North America')` tồn tại trong cơ sở dữ liệu nên áp dụng quy tắc 1.  Nó tạo ra `within_recursive(namerica, 'North America')`.
2. `within(usa, namerica)` tồn tại trong cơ sở dữ liệu và bước trước đó đã tạo `within_recursive(namerica, 'North America')`, do đó quy tắc 2 được áp dụng. Nó tạo ra `within_recursive(usa, 'North America')`.
3. `within(idaho, usa)` tồn tại trong cơ sở dữ liệu và bước trước đó đã tạo `within_recursive(usa, 'North America')`, do đó quy tắc 2 sẽ được áp dụng. Nó tạo ra `within_recursive(idaho, 'North America')`.

Bằng cách áp dụng lặp lại quy tắc 1 và 2, vị từ `within_recursive` có thể cho chúng ta biết tất cả các địa điểm ở Bắc Mỹ (hoặc bất kỳ tên địa điểm nào khác) có trong cơ sở dữ liệu của chúng ta. Quá trình này được minh họa trong Hình 2-6.

![Hình](/img/p084-16.jpg)

*Hình 2-6. Xác định Idaho thuộc Bắc Mỹ, sử dụng quy tắc Datalog từ Ví dụ 2-11.*

Bây giờ quy tắc 3 có thể tìm những người sinh ra ở địa điểm nào đó `BornIn` và sống ở địa điểm nào đó `LivingIn`.  Bằng cách truy vấn với `BornIn = 'United States'` và `LivingIn =` `'Europe'` và để người đó là một biến `Who`, chúng tôi yêu cầu hệ thống Datalog tìm ra giá trị nào có thể xuất hiện cho biến `Who`. Vì vậy, cuối cùng chúng tôi nhận được câu trả lời giống như trong các truy vấn Cypher và SPARQL trước đó.

Cách tiếp cận Datalog yêu cầu một kiểu suy nghĩ khác với các ngôn ngữ truy vấn khác được thảo luận trong chương này, nhưng đó là một cách tiếp cận rất mạnh mẽ vì các quy tắc có thể được kết hợp và sử dụng lại trong các truy vấn khác nhau.  Nó kém thuận tiện hơn đối với các truy vấn một lần đơn giản nhưng có thể xử lý tốt hơn nếu dữ liệu của bạn phức tạp. **Tóm tắt** Mô hình dữ liệu là một chủ đề lớn và trong chương này chúng ta đã xem nhanh rất nhiều mô hình khác nhau.  Chúng tôi không có đủ thời gian để đi sâu vào tất cả các chi tiết của từng mô hình, nhưng hy vọng phần tổng quan đã đủ để kích thích sự thèm muốn tìm hiểu thêm về mô hình phù hợp nhất với yêu cầu ứng dụng của bạn.

Về mặt lịch sử, dữ liệu ban đầu được biểu diễn dưới dạng một cây lớn (mô hình phân cấp), nhưng điều đó không tốt cho việc biểu diễn các mối quan hệ nhiều-nhiều, vì vậy mô hình quan hệ được phát minh để giải quyết vấn đề đó. Gần đây hơn, các nhà phát triển nhận thấy rằng một số ứng dụng cũng không phù hợp với mô hình quan hệ. Các kho dữ liệu “NoSQL” phi quan hệ mới đã phân chia theo hai hướng chính:

1. *Cơ sở dữ liệu tài liệu* nhắm đến các trường hợp sử dụng trong đó dữ liệu có trong các tài liệu độc lập và mối quan hệ giữa tài liệu này với tài liệu khác là rất hiếm.
2. *Cơ sở dữ liệu đồ thị* đi theo hướng ngược lại, nhắm mục tiêu các trường hợp sử dụng trong đó mọi thứ đều có khả năng liên quan đến mọi thứ.

Cả ba mô hình (tài liệu, quan hệ và biểu đồ) đều được sử dụng rộng rãi ngày nay và mỗi mô hình đều tốt trong lĩnh vực tương ứng của nó. Một mô hình có thể được mô phỏng theo mô hình khác — ví dụ: dữ liệu đồ thị có thể được biểu diễn trong cơ sở dữ liệu quan hệ — nhưng kết quả thường khó xử lý. Đó là lý do tại sao chúng tôi có các hệ thống khác nhau cho các mục đích khác nhau chứ không phải một giải pháp chung cho tất cả. Một điểm chung của cơ sở dữ liệu tài liệu và đồ thị là chúng thường không thực thi lược đồ cho dữ liệu mà chúng lưu trữ, điều này có thể giúp ứng dụng thích ứng với các yêu cầu thay đổi dễ dàng hơn.  Tuy nhiên, ứng dụng của bạn rất có thể vẫn giả định rằng dữ liệu có cấu trúc nhất định; vấn đề chỉ là liệu lược đồ đó rõ ràng (được thực thi khi ghi) hay ẩn (được xử lý khi đọc).

Mỗi mô hình dữ liệu đi kèm với ngôn ngữ hoặc khung truy vấn riêng và chúng tôi đã thảo luận về một số ví dụ: SQL, MapReduce, quy trình tổng hợp của MongoDB, Cypher, SPARQL và Datalog. Chúng tôi cũng đã đề cập đến CSS và XSL/XPath, đây không phải là ngôn ngữ truy vấn cơ sở dữ liệu nhưng có những điểm tương đồng thú vị. Mặc dù chúng tôi đã đề cập đến rất nhiều vấn đề nhưng vẫn còn nhiều mô hình dữ liệu chưa được đề cập đến. Chỉ đưa ra một vài ví dụ ngắn gọn:

- Các nhà nghiên cứu làm việc với dữ liệu bộ gen thường cần thực hiện  *tìm kiếm* *trình tự tương tự*, nghĩa là lấy một chuỗi rất dài (biểu thị một chuỗi

DNA molecule) and matching it against a large database of strings that are simi‐ lar, but not identical. None of the databases described here can handle this kind of usage, which is why researchers have written specialized genome database software like GenBank \[48\].

- Particle physicists have been doing Big Data–style large-scale data analysis for decades, and projects like the Large Hadron Collider (LHC) now work with hun‐ dreds of petabytes! At such a scale custom solutions are required to stop the hardware cost from spiraling out of control \[49\].
- *Full-text search* is arguably a kind of data model that is frequently used alongside databases. Information retrieval is a large specialist subject that we won’t cover in great detail in this book, but we’ll touch on search indexes in Chapter 3 and Part III.

We have to leave it there for now. In the next chapter we will discuss some of the trade-offs that come into play when *implementing* the data models described in this chapter.

### References

\[1\] Edgar F. Codd: “A Relational Model of Data for Large Shared Data Banks,” *Com‐* *munications of the ACM*, volume 13, number 6, pages 377–387, June 1970. doi: 10.1145/362384.362685 \[2\] Michael Stonebraker and Joseph M. Hellerstein: “What Goes Around Comes Around,” in *Readings in Database Systems*, 4th edition, MIT Press, pages 2–41, 2005. ISBN: 978-0-262-69314-1 \[3\] Pramod J. Sadalage and Martin Fowler: *NoSQL Distilled*. Addison-Wesley, August 2012. ISBN: 978-0-321-82662-6 \[4\] Eric Evans: “NoSQL: What’s in a Name?,” *blog.sym-link.com*, October 30, 2009.

\[5\] James Phillips: “Surprises in Our NoSQL Adoption Survey,” *blog.couchbase.com*, February 8, 2012.

\[6\] Michael Wagner: *SQL/XML:2006 – Evaluierung der Standardkonformität ausge‐* *wählter* *Datenbanksysteme*. Diplomica Verlag, Hamburg, 2010. ISBN: 978-3-836-64609-3 \[7\] “XML Data in SQL Server,” SQL Server 2012 documentation, *technet.micro‐* *soft.com*, 2013.

\[8\] “PostgreSQL 9.3.1 Documentation,” The PostgreSQL Global Development Group, 2013.

\[9\] “The MongoDB 2.4 Manual,” MongoDB, Inc., 2013.

\[10\] “Tài liệu RethinkDB 1.11,” *rethinkdb.com*, 2013.

\[11\] “Tài liệu về Apache CouchDB 1.6,” *docs.couchdb.org*, 2014.

\[12\] Lin Qiao, Kapil Surlaker, Shirshanka Das, và những người khác: “Về pha cà phê Espresso tươi: Nền tảng phục vụ dữ liệu phân tán của LinkedIn,” tại *Hội nghị quốc tế* *ACM về quản lý dữ liệu* (SIGMOD), tháng 6 năm 2013.

\[13\] Rick Long, Mark Harrington, Robert Hain và Geoff Nicholls:  *IMS Primer*. IBM Redbook SG24-5352-00, Tổ chức hỗ trợ kỹ thuật quốc tế của IBM, tháng 1 năm 2000.

\[14\] Stephen D. Bartlett: “IMS của IBM—Những huyền thoại, thực tế và cơ hội,” The Clipper Group Navigator, TCG2013015LI, tháng 7 năm 2013.

\[15\] Sarah Mei: “Tại sao bạn không bao giờ nên sử dụng MongoDB,” *sarahmei.com*, ngày 11 tháng 11 năm 2013.

\[16\] J. S. Knowles và D. M. R. Bell: “Mô hình CODASYL,” trong  *Cơ sở dữ liệu—Vai* *trò và cấu trúc: Một khóa học nâng cao*, do P. M. Stocker, P. M. D. Gray và M. P. Atkinson biên tập, trang 19–56, Nhà xuất bản Đại học Cambridge, 1984. ISBN: 978-0-521-25430-4 \[17\] Charles W. Bachman: “Lập trình viên là người điều hướng,” *Truyền thông của* *ACM*, tập 16, số 11, trang 653–658, tháng 11 năm 1973. doi: 10.1145/355611.362534

\[18\] Joseph M. Hellerstein, Michael Stonebraker và James Hamilton: “Kiến trúc của hệ thống cơ sở dữ liệu,”  *Nền tảng và xu hướng trong cơ sở dữ liệu*, tập 1, số 2, trang 141–259, tháng 11 năm 2007. doi:10.1561/1900000002 \[19\] Sandeep Parikh và Kelly Stirman: “Thiết kế lược đồ cho dữ liệu chuỗi thời gian trong MongoDB,” *blog.mongodb.org*, ngày 30 tháng 10 năm 2013.

\[20\] Martin Fowler: “Cấu trúc dữ liệu không có lược đồ,”  *martinfowler.com*, ngày 7 tháng 1 năm 2013.

\[21\] Amr Awadallah: “Schema-on-Read so với Schema-on-Write,” tại  *Berkeley* *EECS RAD Lab Retreat*, Santa Cruz, CA, tháng 5 năm 2009.

\[22\] Martin Odersky: “Rắc rối với các loại,” tại *Vòng lặp kỳ lạ*, tháng 9 năm 2013.

\[23\] Conrad Irwin: “MongoDB—Lời thú nhận của một người yêu thích PostgreSQL,” tại *HTML5DevConf*, tháng 10 năm 2013.

\[24\] “Tài liệu về Bộ công cụ Percona: pt-online-schema-change,” Percona Ireland Ltd., 2013.

\[25\] Rany Keddo, Tobias Bielohlawek và Tobias Schmidt: “Máy di chuyển Hadron lớn,” SoundCloud, 2013.

\[26\] Shlomi Noach: “gh-ost: Công cụ di chuyển lược đồ trực tuyến của GitHub dành cho MySQL,” *githubengineering.com*, ngày 1 tháng 8 năm 2016.

\[27\] James C. Corbett, Jeffrey Dean, Michael Epstein và những người khác: “Spanner: Cơ sở dữ liệu phân phối toàn cầu của Google,” tại  *Hội nghị chuyên đề* *USENIX lần thứ 10 về thiết kế và triển khai hệ điều hành* (OSDI), tháng 10 năm 2012. \[28\] Donald K. Burleson: “Giảm I/O với Bảng cụm Oracle,” *dba-oracle.com*.

\[29\] Fay Chang, Jeffrey Dean, Sanjay Ghemawat, và những người khác: “Bigtable: Hệ thống lưu trữ phân tán cho dữ liệu có cấu trúc,” tại  *Hội nghị chuyên đề USENIX* *lần thứ 7 về thiết kế và triển khai hệ điều hành* (OSDI), tháng 11 năm 2006.

\[30\] Bobbie J. Cochrane và Kathy A. McKnight: “Khả năng JSON của DB2, Phần 1: Giới thiệu về DB2 JSON,” IBM DeveloperWorks, ngày 20 tháng 6 năm 2013.

\[31\] Herb Sutter: “Bữa trưa miễn phí đã kết thúc: Bước chuyển cơ bản hướng tới tính đồng thời trong phần mềm,” *Dr. Nhật ký của Dobb*, tập 30, số 3, trang 202-210, tháng 3 năm 2005.

\[32\] Joseph M. Hellerstein: “Mệnh lệnh khai báo: Kinh nghiệm và phỏng đoán trong logic phân tán,” Kỹ thuật điện và Khoa học máy tính, Đại học California tại Berkeley, Báo cáo công nghệ UCB/EECS-2010-90, tháng 6 năm 2010.

\[33\] Jeffrey Dean và Sanjay Ghemawat: “MapReduce: Xử lý dữ liệu đơn giản hóa trên các cụm lớn,” tại  *Hội nghị chuyên đề USENIX lần thứ 6 về thiết kế và triển khai* *hệ điều hành* (OSDI), tháng 12 năm 2004.

\[34\] Craig Kerstiens: “JavaScript trong Postgres của bạn,” *blog.heroku.com*, ngày 5 tháng 6 năm 2013.

\[35\] Nathan Bronson, Zach Amsden, George Cabrera, và những người khác: “TAO: Kho dữ liệu phân tán của Facebook cho đồ thị xã hội,” tại  *Hội nghị kỹ thuật thường* *niên USENIX* (USENIX ATC), tháng 6 năm 2013.

\[36\] “Tài liệu về Apache TinkerPop3.2.3,” *tinkerpop.apache.org*, tháng 10 năm 2016.

\[37\] “Sổ tay Neo4j v2.0.0,” Công nghệ Neo, 2013.

\[38\] Emil Eifrem: Thư từ trên Twitter, ngày 3 tháng 1 năm 2014.

\[39\] David Beckett và Tim Berners-Lee: “Rùa – Ngôn ngữ ba RDF ngắn gọn,” Bài gửi của Nhóm W3C, ngày 28 tháng 3 năm 2011.

\[40\] “Tài nguyên phát triển dữ liệu,” Đối tác siêu dữ liệu, LLC, 2013.

\[41\] Nhóm làm việc W3C RDF: “Khung mô tả tài nguyên (RDF),” *w3.org*, ngày 10 tháng 2 năm 2004.

\[42\] “Apache Jena,” Tổ chức phần mềm Apache.

\[43\] Steve Harris, Andy Seaborne và Eric Prud'hommeux: “Ngôn ngữ truy vấn SPARQL 1.1,” Khuyến nghị của W3C, tháng 3 năm 2013.

\[44\] Todd J. Green, Shan Shan Huang, Boon Thau Loo và Wenchao Zhou: “Xử lý truy vấn đệ quy và nhật ký dữ liệu,” *Nền tảng và xu hướng trong cơ sở dữ liệu*, tập 5, số 2, trang 105–195, tháng 11 năm 2013. doi:10.1561/1900000017 \[45\] Stefano Ceri, Georg Gottlob và Letizia Tanca: “Những điều bạn luôn muốn biết về Datalog (và chưa bao giờ dám hỏi),” *IEEE Transactions on Knowledge and Data* *Engineering*, tập 1, số 1, trang 146–166, tháng 3 năm 1989. doi: 10.1109/69.43410

\[46\] Serge Abiteboul, Richard Hull, và Victor Vianu:  *Cơ sở dữ liệu*. Addison-Wesley, 1995. ISBN: 978-0-201-53771-0, có sẵn trực tuyến tại *web-dam.inria.fr/Alice* \[47\] Nathan Marz: “Cascalog,” *cascalog.org*.

\[48\] Dennis A. Benson, Ilene Karsch-Mizrachi, David J. Lipman, et al.: “GenBank,” *Nghiên cứu Axit Nucleic*, tập 36, Số phát hành cơ sở dữ liệu, trang D25–D30, tháng 12 năm 2007. doi:10.1093/nar/gkm929 \[49\] Fons Rademakers: “ROOT cho phân tích dữ liệu lớn,” tại *Hội thảo về tương lai* *của quản lý dữ liệu lớn*, London, Vương quốc Anh, tháng 6 năm 2013.

![Hình](/img/p090-17.jpg)

