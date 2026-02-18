
CREATE OR REPLACE FUNCTION core.get_state_all_states_v2(subpoena_goal float)
RETURNS TABLE(cantidad bigint, percentSubpoena float) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) AS cantidad,
        (COUNT(*) / subpoena_goal::float) * 100 AS percentSubpoena
    FROM core.comparendos
    WHERE 
        state = ANY (ARRAY[1, 3, 4]) 
        AND EXTRACT(MONTH FROM CURRENT_DATE) = EXTRACT(MONTH FROM creation_date)
    GROUP BY state;
END;
$$ LANGUAGE plpgsql;;
;




SELECT count(*) cantidad, (count(*)/10::float)*100 percentSubpoena
from core.comparendos
where state = 1 and EXTRACT(MONTH FROM date_trunc('month', CURRENT_DATE)) = EXTRACT(MONTH FROM date_trunc('month', creation_date));



CREATE OR REPLACE FUNCTION core.get_state_all_states(subpoena_goal float) 
	RETURNS TABLE(cantidad bigint, percentSubpoena float) AS $$
	DECLARE
	arr1 int[] := array[1, 3, 4];
	var int;
    BEGIN
		FOREACH var IN ARRAY arr1
		LOOP	
			 RETURN QUERY
			 SELECT count(*) cantidad, (count(*)/subpoena_goal::float)*100 percentSubpoena
			 from core.comparendos
			 where state = var and EXTRACT(MONTH FROM date_trunc('month', CURRENT_DATE)) = EXTRACT(MONTH FROM date_trunc('month', creation_date));
		END LOOP;
    END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION core.rank_infractions() 
	RETURNS TABLE(cantidad bigint, code varchar) AS $$
	DECLARE
	result_variable_name integer[]; 
	var int;
    BEGIN
		SELECT array_agg(id)
		INTO result_variable_name
		FROM params.infractions;
	
		FOREACH var IN ARRAY result_variable_name
		LOOP	
			 RETURN QUERY
			 SELECT COUNT(*), (SELECT code FROM params.infractions WHERE id = var) code
			 FROM core.comparendos co
			 INNER JOIN params.infractions inf ON inf.id = co.infraction_id
			 WHERE infraction_id = var
			 ORDER BY COUNT asc
			 LIMIT 5;
		END LOOP;
    END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION core.top_five_infractors() 
	RETURNS TABLE(identification varchar, names varchar, count bigint) AS $$
    BEGIN
	RETURN QUERY
		SELECT i.identification, i.names, count(*)
		FROM core.infractor i group by (i.identification, i.names) order by count asc limit 5;
    END;
$$ LANGUAGE plpgsql;
