# Tennis-Mate
> 테니스 매칭을 위한 1인 웹 커뮤니티 서비스입니다.
>
>실력/지역/시간대가 맞는 테니스 친구를 찾고, 매칭을 등록·검색해보세요~

# 제공 기능
1. 게시글 CRUD - 게시글을 작성 수정 삭제하고 타인의 게시글을 조회할 수 있음
2. 댓글 CRUD - 게시글에 댓글을 작성 수정 삭제할 수 있다.
3. 댓글 무한 스크롤 - 여러 댓글들을 한 게시글 화면 안에서 무한 스크롤 방식으로 조회할 수 있다.
4. 프로필 수정 - 사용자의 개인 프로필 이미지나 닉네임, 비밀번호 등을 변경할 수 있다.
6. 이미지 업로드 - 게시글을 작성하거나 수정할 때 이미지를 업로드할 수 있다.

# 폴더 구조
```text
root
└─ src
   └─ pages
      ├─ api
      ├─ common
      │  ├─ header
      │  ├─ image
      │  ├─ modal
      │  └─ token
      ├─ login
      ├─ main_board
      ├─ password_update
      ├─ post_create
      ├─ post_detail
      ├─ post_update
      ├─ signup
      └─ user_update
```
각 도메인 패키지 하위에는 `html, css ,js` 파일들이 응집되어있음

# 영상

https://github.com/user-attachments/assets/a36cfe53-d253-44ee-bdfe-98d52b7dd3d6



# 기여자 정보
| 역할    | 이름 | GitHub                              |
|-------|----|-------------------------------------|
| 1인 개발 | 정용훈 | [링크](https://github.com/hoooonshub) |
