/* Dusk plum and copper. The colours of the scene and of the pictures people share. css/look.css has the colours of the page. */
window.LOOK = {
  /* The phone's own top bar, and the flash between themes: dark, light */
  bar: ['#150a17', '#eaddd9'], wipe: ['#1f1022', '#f3e8e3'],
  /* The background of a finger-written name, from the middle outwards */
  ink: ['#5a2f50', '#2a1430', '#120813'],
  /* The picture of a wish */
  card: { back: '#2c182ef2', edge: '#e0ab8680', name: '#ebbd9b', rule: '#5b3f59', shade: '#150a17', title: '#efc7a6', soft: '#d3c0cd' },
  /* The scene: red, green and blue, each from 0 to 1 with a decimal point */
  scene: {
    /* the top of the sky by day */
    skyTop: '.66,.58,.78',
    /* clouds at night */
    cloud: '.105,.130,.215',
    /* the horizon by day and at night */
    dawn: '.99,.68,.54', dawnNight: '.74,.36,.27',
    /* smoke of the fireworks at night */
    smoke: '.140,.100,.135',
    /* the ridges, near and far */
    hillNight: '.200,.115,.200', hillNightFar: '.072,.034,.078', hillDay: '.80,.72,.78', hillDayFar: '.52,.41,.53',
    /* haze and mist at night */
    hazeNight: '.270,.160,.235', mistNight: '.20,.215,.31',
    /* the sky in the lake */
    mirrorDay: '.95,.90,.90', mirrorNight: '.17,.095,.165',
    /* the water */
    lakeDay: '.55,.46,.56', lakeNight: '.050,.026,.058',
    /* the hill of the cross, near and far */
    groundNight: '.062,.034,.064', groundNightFar: '.040,.018,.046', groundDay: '.38,.30,.38', groundDayFar: '.31,.22,.32',
  },
};
