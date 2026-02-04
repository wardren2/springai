package com.exercise.demoforllm.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TodoCategory {
    DEVELOPMENT("개발"),
    CERTIFICATION("자격증"),
    GETAJOB("취업"),
    ENGLISH("영어"),
    SHOPPING("쇼핑"),
    HOUSECHORE("집안일"),
    WORKOUT("운동"),
    HOBBY("취미"),
    TALKWITHDAMIEN("데미안과 대화"),
    EVENT("일정"),
    OTHER("기타");

    private final String displayName;



}
