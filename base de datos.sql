create database if not exists tienda;
use tienda;

create table if not exists producto(
id int auto_increment primary key,
nombre varchar(100) not null,
precio decimal (10,2)not null,
stock int not null);

insert into producto (nombre,precio,stock) values
('Teclado Mecanico RGB',12000.00,15),
('Mouse Gamer Inalambrico',75000.00,20),
('Monitor 24 Pulgadas FHD',450000.00,8);

select * from producto;

create table if not exists contactos (
    id int auto_increment primary key,
    nombre varchar(100) not null,
    correo varchar(150) not null,
    asunto varchar(200) not null,
    mensaje text not null,
    fecha_creacion timestamp default current_timestamp
);